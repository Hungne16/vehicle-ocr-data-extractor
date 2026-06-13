import { normalizeText, removeVietnameseTone, splitOcrLines } from "./normalizeText";

export function findByLabels(text, labels) {
  const lines = splitOcrLines(text);
  const variants = labels.flatMap(getLabelVariants);

  for (const label of variants) {
    const direct = findInlineValue(lines, label);
    if (direct) return cleanValue(direct);
  }

  const normalizedLines = lines.map(normalizeText);
  for (const label of variants.map(normalizeText)) {
    const index = normalizedLines.findIndex((line) => line.includes(label));
    if (index >= 0 && lines[index + 1]) return cleanValue(lines[index + 1]);
  }

  return "";
}

export function matchFirst(text, patterns) {
  for (const pattern of patterns) {
    const match = String(text || "").match(pattern);
    if (match?.[1] || match?.[0]) return cleanValue(match[1] || match[0]);
  }
  return "";
}

export function extractPlateNumber(text) {
  const labeled = findByLabels(text, [
    "Biển số xe",
    "Biển đăng ký",
    "Biển kiểm soát",
    "License plate",
    "Plate number",
    "Registration number"
  ]);
  const fromLabel = labeled.match(/\b\d{2}[A-Z]{1,2}[-\s]?\d{3}[.\s]?\d{2}\b/i);
  if (fromLabel) return normalizePlate(fromLabel[0]);

  return normalizePlate(
    matchFirst(text, [
      /\b(\d{2}[A-Z]{1,2}[-\s]?\d{3}[.\s]?\d{2})\b/i,
      /\b(\d{2}[A-Z]{1,2}[-\s]?\d{4,5})\b/i
    ])
  );
}

export function extractDateByLabels(text, labels) {
  const value = findByLabels(text, labels);
  return extractDate(value) || extractDate(matchFirst(text, buildDatePatterns(labels)));
}

export function extractDate(value) {
  return matchFirst(value, [
    /\b(\d{1,2}\s*[/-]\s*\d{1,2}\s*[/-]\s*\d{2,4})\b/,
    /\b(\d{4}\s*[/-]\s*\d{1,2}\s*[/-]\s*\d{1,2})\b/
  ]).replace(/\s+/g, "");
}

export function extractYear(value) {
  return matchFirst(value, [/\b((?:19|20)\d{2})\b/]);
}

export function cleanValue(value) {
  const raw = String(value || "");
  const afterAnswer = raw.match(/(?:answer|value|gia tri)\s*[:\-–—]\s*(.+)$/i)?.[1] || raw;

  return afterAnswer
    .split(/\r?\n/)[0]
    .replace(/^[\s:;,\-.–—]+/, "")
    .replace(/[.\-–—_]{2,}/g, " ")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function findInlineValue(lines, label) {
  const escaped = escapeRegex(label);
  const pattern = new RegExp(`${escaped}\\s*[:\\-–—]?\\s*(.+)$`, "i");
  const normalizedLabel = normalizeText(label);

  for (const line of lines) {
    const match = line.match(pattern);
    if (match?.[1]) return match[1];

    const normalizedLine = normalizeText(line);
    if (normalizedLine.startsWith(normalizedLabel)) {
      return line.slice(label.length);
    }
  }

  return "";
}

function getLabelVariants(label) {
  const noTone = removeVietnameseTone(label);
  return Array.from(new Set([label, noTone, label.replace(/\//g, " "), noTone.replace(/\//g, " ")]));
}

function buildDatePatterns(labels) {
  return labels.flatMap((label) => {
    const escaped = escapeRegex(label);
    return [
      new RegExp(`${escaped}\\s*[:\\-–—]?\\s*(\\d{1,2}\\s*[/-]\\s*\\d{1,2}\\s*[/-]\\s*\\d{2,4})`, "i"),
      new RegExp(`${escaped}\\s*[:\\-–—]?\\s*(\\d{4}\\s*[/-]\\s*\\d{1,2}\\s*[/-]\\s*\\d{1,2})`, "i")
    ];
  });
}

function normalizePlate(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/^(\d{2}[A-Z]{1,2})(\d)/, "$1-$2")
    .replace(/(\d{3})(\d{2})$/, "$1.$2");
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
