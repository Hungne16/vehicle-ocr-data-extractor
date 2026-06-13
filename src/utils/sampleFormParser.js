import { extractDate, extractPlateNumber, extractYear, findByLabels, matchFirst } from "./regexHelpers";

export function extractVehicleSampleFormData(text) {
  const data = {
    documentType: "vehicle_registration",
    plateNumber: extractPlateNumber(text),
    ownerName: sampleValue(text, ["Chủ xe", "Chu xe", "Owner", "ownerName", "Full name"]),
    brand: sampleValue(text, ["Hãng xe", "Hang xe", "Nhãn hiệu", "Nhan hieu", "Brand", "Make"]),
    model: sampleValue(text, ["Dòng xe", "Dong xe", "Số loại", "So loai", "Model"]),
    color: sampleValue(text, ["Màu sơn", "Mau son", "Color"]),
    manufactureYear: extractYear(sampleValue(text, ["Năm sản xuất", "Nam san xuat", "Năm / Nước sản xuất", "Nam / Nuoc san xuat", "Manufacture year"])) || extractYear(text),
    chassisNumber: cleanSerial(sampleValue(text, ["Số khung", "So khung", "Chassis", "Chassis No", "VIN"])),
    engineNumber: cleanSerial(sampleValue(text, ["Số máy", "So may", "Số động cơ", "So dong co", "Engine", "Engine No"])),
    issuedDate: extractDate(sampleValue(text, ["Ngày đăng ký", "Ngay dang ky", "Ngày cấp", "Ngay cap", "Issue date", "Issued date", "Registration date"])),
    validUntil: "",
    inspectionReportNumber: "",
    inspectionCenter: "",
    note: sampleValue(text, ["Ghi chú", "Ghi chu", "Note", "Remark"])
  };

  return normalizeSampleData(data);
}

export function sampleFormConfidence(data) {
  const required = ["plateNumber", "ownerName", "brand", "model", "chassisNumber", "engineNumber"];
  const filled = required.filter((field) => Boolean(data[field])).length;
  return Number(Math.min(0.98, filled / required.length).toFixed(2));
}

function sampleValue(text, labels) {
  const direct = findByLabels(text, labels);
  if (direct) return trimNoise(direct);

  const labelPattern = labels
    .map((label) => escapeRegex(label))
    .join("|");

  return trimNoise(matchFirst(text, [
    new RegExp(`(?:${labelPattern})\\s*(?:\\|[^\\n]*)?(?:answer|value|gia tri)?\\s*[:\\-–—]?\\s*([^\\n]+)`, "i"),
    new RegExp(`\\d+\\.?\\s*(?:${labelPattern})\\s*[:\\-–—.\\s]+([^\\n]+)`, "i")
  ]));
}

function normalizeSampleData(data) {
  return {
    ...data,
    ownerName: normalizePersonName(data.ownerName),
    brand: normalizeShortValue(data.brand).toUpperCase(),
    model: normalizeShortValue(data.model).toUpperCase(),
    color: normalizeShortValue(data.color),
    note: normalizeShortValue(data.note),
    confidence: sampleFormConfidence(data)
  };
}

function normalizePersonName(value) {
  return trimNoise(value)
    .replace(/[^a-zA-ZÀ-ỹ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function normalizeShortValue(value) {
  return trimNoise(value)
    .replace(/\s+/g, " ")
    .trim();
}

function cleanSerial(value) {
  return trimNoise(value)
    .replace(/[^a-zA-Z0-9-]/g, "")
    .toUpperCase();
}

function trimNoise(value) {
  const raw = String(value || "");
  const afterAnswer = raw.match(/(?:answer|value|gia tri)\s*[:\-–—]\s*(.+)$/i)?.[1] || raw;
  return afterAnswer
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(Mã|Ma|ID)\s*[:\-–—]?\s*[a-zA-Z0-9_]+\b/gi, " ")
    .replace(/^[\s:;,\-.–—|]+/, "")
    .replace(/[.\-–—_]{2,}/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
