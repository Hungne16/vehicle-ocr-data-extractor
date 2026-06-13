import { VEHICLE_SAMPLE_TEMPLATE } from "@/config/formTemplates";
import { normalizeFieldValue, sampleFormConfidence } from "./sampleFormParser";

const OCR_SPACE_URL = "https://api.ocr.space/parse/image";

export async function extractByFixedTemplate(file, template = VEHICLE_SAMPLE_TEMPLATE) {
  const image = await loadImage(file);
  const formCanvas = cropFormCanvas(image, template.imageBox);
  const { data, rawLines } = await extractTemplateFields(formCanvas, template);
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

async function extractTemplateFields(formCanvas, template) {
  const data = {
    documentType: "vehicle_registration"
  };
  const rawLines = [];

  for (const field of template.fields) {
    const blob = await cropFieldBlob(formCanvas, field.box);
    const text = await readFieldWithOcrSpace(blob);
    const value = normalizeFieldValue(field.key, text);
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
  const paddingX = 0.006;
  const paddingY = 0.008;
  const sx = Math.max(0, formCanvas.width * (left - paddingX));
  const sy = Math.max(0, formCanvas.height * (top - paddingY));
  const sw = Math.min(formCanvas.width - sx, formCanvas.width * (width + paddingX * 2));
  const sh = Math.min(formCanvas.height - sy, formCanvas.height * (height + paddingY * 2));

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(260, Math.round(sw * 4));
  canvas.height = Math.max(70, Math.round(sh * 4));

  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(formCanvas, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  boostContrast(canvas);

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

function boostContrast(canvas) {
  const context = canvas.getContext("2d");
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  for (let index = 0; index < data.length; index += 4) {
    const gray = data[index] * 0.299 + data[index + 1] * 0.587 + data[index + 2] * 0.114;
    const value = gray > 180 ? 255 : gray < 115 ? 0 : gray;
    data[index] = value;
    data[index + 1] = value;
    data[index + 2] = value;
  }

  context.putImageData(imageData, 0, 0);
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
