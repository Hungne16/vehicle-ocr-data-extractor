import { extractDate, extractPlateNumber, extractYear } from "./regexHelpers";
import { normalizeText, removeVietnameseTone, splitOcrLines } from "./normalizeText";

const FIELD_LABELS = {
  ownerName: ["Chủ xe", "Chu xe", "Owner", "ownerName", "Full name"],
  brand: ["Hãng xe", "Hang xe", "Nhãn hiệu", "Nhan hieu", "Brand", "Make"],
  model: ["Dòng xe", "Dong xe", "Số loại", "So loai", "Model", "Type"],
  color: ["Màu sơn", "Mau son", "Màu xe", "Mau xe", "Color"],
  manufactureYear: ["Năm sản xuất", "Nam san xuat", "Năm / Nước sản xuất", "Nam / Nuoc san xuat", "Manufacture year"],
  chassisNumber: ["Số khung", "So khung", "Chassis", "Chassis No", "VIN"],
  engineNumber: ["Số máy", "So may", "Số động cơ", "So dong co", "Engine", "Engine No"],
  issuedDate: ["Ngày đăng ký", "Ngay dang ky", "Ngày cấp", "Ngay cap", "Issue date", "Issued date", "Registration date"],
  note: ["Ghi chú", "Ghi chu", "Note", "Remark"]
};

export function extractVehicleSampleFormData(text) {
  const data = {
    documentType: "vehicle_registration",
    plateNumber: normalizeFieldValue("plateNumber", extractPlateNumber(text) || findFieldText(text, ["Biển số xe", "Bien so xe", "Biển đăng ký", "Bien dang ky", "License plate"])),
    ownerName: normalizeFieldValue("ownerName", findFieldText(text, FIELD_LABELS.ownerName)),
    brand: normalizeFieldValue("brand", findFieldText(text, FIELD_LABELS.brand)),
    model: normalizeFieldValue("model", findFieldText(text, FIELD_LABELS.model)),
    color: normalizeFieldValue("color", findFieldText(text, FIELD_LABELS.color)),
    manufactureYear: normalizeFieldValue("manufactureYear", findFieldText(text, FIELD_LABELS.manufactureYear) || extractYear(text)),
    chassisNumber: normalizeFieldValue("chassisNumber", findFieldText(text, FIELD_LABELS.chassisNumber)),
    engineNumber: normalizeFieldValue("engineNumber", findFieldText(text, FIELD_LABELS.engineNumber)),
    issuedDate: normalizeFieldValue("issuedDate", findFieldText(text, FIELD_LABELS.issuedDate)),
    validUntil: "",
    inspectionReportNumber: "",
    inspectionCenter: "",
    note: normalizeFieldValue("note", findFieldText(text, FIELD_LABELS.note))
  };

  return {
    ...data,
    confidence: sampleFormConfidence(data)
  };
}

export function sampleFormConfidence(data) {
  const required = ["plateNumber", "ownerName", "brand", "model", "chassisNumber", "engineNumber"];
  const filled = required.filter((field) => Boolean(data[field])).length;
  return Number(Math.min(0.98, filled / required.length).toFixed(2));
}

export function normalizeFieldValue(key, value) {
  const cleaned = cleanCandidate(value, FIELD_LABELS[key] || []);
  if (!cleaned) return "";

  if (key === "plateNumber") {
    const match = cleaned.match(/\d{2}[A-Z]{1,2}[-\s]?\d{3}[.\s]?\d{2}/i);
    return match ? formatPlate(match[0]) : "";
  }

  if (key === "ownerName") {
    return cleaned
      .replace(/[^a-zA-ZÀ-ỹ\s]/g, " ")
      .replace(/\b(answer|value|owner|fullname|full name)\b/gi, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toUpperCase();
  }

  if (key === "brand") {
    return onlyMeaningfulWords(cleaned, 4).toUpperCase();
  }

  if (key === "model") {
    return onlyMeaningfulWords(cleaned, 6).toUpperCase();
  }

  if (key === "color") {
    return onlyMeaningfulWords(cleaned, 5);
  }

  if (key === "manufactureYear") {
    return extractYear(cleaned);
  }

  if (key === "chassisNumber" || key === "engineNumber") {
    return extractSerial(cleaned);
  }

  if (key === "issuedDate" || key === "validUntil") {
    return extractDate(cleaned);
  }

  return cleaned;
}

function findFieldText(text, labels) {
  const lines = splitOcrLines(text);
  const normalizedLabels = labels.flatMap((label) => [
    normalizeText(label),
    normalizeText(removeVietnameseTone(label))
  ]);

  const candidates = [];

  lines.forEach((line, index) => {
    const normalizedLine = normalizeText(line);
    const matchesLabel = normalizedLabels.some((label) => label && normalizedLine.includes(label));
    if (!matchesLabel) return;

    const sameLine = cleanCandidate(line, labels);
    if (sameLine) candidates.push(sameLine);

    const nextLine = lines[index + 1] ? cleanCandidate(lines[index + 1], labels) : "";
    if (nextLine && !looksLikeLabelOnly(nextLine)) candidates.push(nextLine);
  });

  return chooseBestCandidate(candidates);
}

function cleanCandidate(value, labels = []) {
  let text = String(value || "")
    .replace(/\r?\n/g, " ")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const answerMatch = text.match(/(?:answer|value|gia tri|giá trị)\s*[:\-–—]\s*(.+)$/i);
  if (answerMatch?.[1]) text = answerMatch[1];

  const colonParts = text.split(/[:：]/).map((part) => part.trim()).filter(Boolean);
  if (colonParts.length > 1) text = colonParts[colonParts.length - 1];

  const pipeParts = text.split("|").map((part) => part.trim()).filter(Boolean);
  if (pipeParts.length > 1) text = pipeParts[pipeParts.length - 1];

  text = text
    .replace(/^\d+\.?\s*/, "")
    .replace(/[._\-–—]{2,}/g, " ")
    .replace(/^[\s:;,\-.–—|]+/, "")
    .trim();

  for (const label of labels) {
    const variants = [label, removeVietnameseTone(label)];
    for (const variant of variants) {
      text = text.replace(new RegExp(escapeRegex(variant), "ig"), " ");
    }
  }

  return text
    .replace(/\b(answer|value|gia tri|giá trị)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function chooseBestCandidate(candidates) {
  const cleaned = candidates
    .map((candidate) => candidate.trim())
    .filter(Boolean)
    .filter((candidate) => !looksLikeLabelOnly(candidate));

  if (!cleaned.length) return "";

  return cleaned
    .sort((a, b) => scoreCandidate(b) - scoreCandidate(a))[0];
}

function scoreCandidate(value) {
  let score = 0;
  if (/\d{2}[A-Z]{1,2}[-\s]?\d{3}/i.test(value)) score += 8;
  if (/(19|20)\d{2}/.test(value)) score += 4;
  if (/[A-Z0-9]{8,}/i.test(value)) score += 5;
  if (/^[a-zA-ZÀ-ỹ0-9\s./-]+$/.test(value)) score += 2;
  score += Math.min(value.length, 40) / 40;
  if (value.length > 80) score -= 5;
  return score;
}

function looksLikeLabelOnly(value) {
  const normalized = normalizeText(value);
  if (!normalized) return true;
  return [
    "phieu thong tin xe",
    "sample vehicle information",
    "for ocr test",
    "loai giay to",
    "bien so",
    "chu xe",
    "hang xe",
    "dong xe",
    "mau son",
    "nam san xuat",
    "so khung",
    "so may",
    "ngay dang ky",
    "ghi chu"
  ].some((label) => normalized === label || normalized.startsWith(`${label} `) && normalized.length < label.length + 8);
}

function onlyMeaningfulWords(value, maxWords) {
  return value
    .replace(/[^a-zA-ZÀ-ỹ0-9\s./-]/g, " ")
    .replace(/\b(answer|value|brand|make|model|type|color)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, maxWords)
    .join(" ");
}

function extractSerial(value) {
  const compact = value.replace(/[^a-zA-Z0-9-]/g, "").toUpperCase();
  const match = compact.match(/[A-Z0-9][A-Z0-9-]{5,24}/);
  return match ? match[0] : "";
}

function formatPlate(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/^(\d{2}[A-Z]{1,2})(\d)/, "$1-$2")
    .replace(/(\d{3})(\d{2})$/, "$1.$2");
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
