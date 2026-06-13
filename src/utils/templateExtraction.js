import { VEHICLE_SAMPLE_TEMPLATE } from "@/config/formTemplates";
import { extractVehicleSampleFormData, sampleFormConfidence } from "./sampleFormParser";

const OCR_SPACE_URL = "https://api.ocr.space/parse/image";

export async function extractByFixedTemplate(file, template = VEHICLE_SAMPLE_TEMPLATE) {
  const image = await loadImage(file);
  const formCanvas = cropFormCanvas(image, template.imageBox);
  const fullFormBlob = await canvasToBlob(formCanvas);
  const fullText = await readFieldWithOcrSpace(fullFormBlob);
  const parsed = extractVehicleSampleFormData(fullText);
  let data = { ...parsed };
  let rawLines = fullText ? [fullText] : [];

  if (sampleFormConfidence(data) < 0.75) {
    const fieldResult = await extractMissingFields(formCanvas, template, data);
    data = fieldResult.data;
    rawLines = [...rawLines, ...fieldResult.rawLines];
  }

  const confidence = sampleFormConfidence(data);

  return {
    fileName: file.name,
    provider: "template+ocrspace",
    extractionMethod: "template",
    usedGpt: false,
    rawText: rawLines.join("\n"),
    data: {
      ...data,
      confidence
    },
    requestedFields: [
      { key: "documentType", label: "Loại giấy tờ", aliases: [] },
      ...template.fields.map((field) => ({
        key: field.key,
        label: field.label,
        aliases: []
      }))
    ],
    missingFields: template.fields.filter((field) => !data[field.key]).map((field) => field.key),
    validation: {
      valid: confidence >= 0.75,
      missingFields: template.fields.filter((field) => !data[field.key]).map((field) => field.key),
      errors: []
    },
    sheetName: "Vehicle Records",
    columns: []
  };
}

async function extractMissingFields(formCanvas, template, currentData) {
  const data = { ...currentData };
  const rawLines = [];
  const importantMissing = template.fields.filter((field) => !data[field.key]);

  for (const field of importantMissing) {
    const blob = await cropFieldBlob(formCanvas, field.box);
    const text = await readFieldWithOcrSpace(blob);
    const value = normalizeTemplateValue(field.key, text);
    data[field.key] = value;
    rawLines.push(`${field.label}: ${value || text}`);
  }

  return { data, rawLines };
}

function cropFormCanvas(image, box) {
  const canvas = document.createElement("canvas");
  const sx = image.width * box.left;
  const sy = image.height * box.top;
  const sw = image.width * box.width;
  const sh = image.height * box.height;

  canvas.width = Math.round(sw);
  canvas.height = Math.round(sh);
  const context = canvas.getContext("2d");
  context.drawImage(image, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function cropFieldBlob(formCanvas, box) {
  const [left, top, width, height] = box;
  const paddingX = 0.015;
  const paddingY = 0.012;
  const sx = Math.max(0, formCanvas.width * (left - paddingX));
  const sy = Math.max(0, formCanvas.height * (top - paddingY));
  const sw = Math.min(formCanvas.width - sx, formCanvas.width * (width + paddingX * 2));
  const sh = Math.min(formCanvas.height - sy, formCanvas.height * (height + paddingY * 2));

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(220, Math.round(sw * 3));
  canvas.height = Math.max(60, Math.round(sh * 3));

  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(formCanvas, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

function canvasToBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

async function readFieldWithOcrSpace(blob) {
  if (!blob) return "";

  const formData = new FormData();
  formData.append("file", blob, "field.png");
  formData.append("language", "eng");
  formData.append("isOverlayRequired", "false");
  formData.append("scale", "true");
  formData.append("OCREngine", "2");

  const response = await fetch(OCR_SPACE_URL, {
    method: "POST",
    headers: {
      apikey: process.env.NEXT_PUBLIC_OCR_SPACE_API_KEY || "helloworld"
    },
    body: formData
  });
  const payload = await response.json();
  if (!response.ok || payload.IsErroredOnProcessing) return "";

  return (payload.ParsedResults || [])
    .map((item) => item.ParsedText || "")
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeTemplateValue(key, text) {
  const value = String(text || "").trim();
  if (!value) return "";

  if (key === "plateNumber") {
    const match = value.match(/\d{2}[A-Z]{1,2}[-\s]?\d{3}[.\s]?\d{2}/i);
    return match ? match[0].toUpperCase().replace(/\s+/g, "") : value.toUpperCase();
  }

  if (key === "manufactureYear") {
    const match = value.match(/(?:19|20)\d{2}/);
    return match ? match[0] : value;
  }

  if (key === "issuedDate") {
    const match = value.match(/\d{1,2}\s*[/-]\s*\d{1,2}\s*[/-]\s*\d{2,4}/);
    return match ? match[0].replace(/\s+/g, "") : value;
  }

  return value.replace(/^[.:;\-\s]+/, "").trim();
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Không thể đọc ảnh theo mẫu cố định."));
    };
    image.src = url;
  });
}
