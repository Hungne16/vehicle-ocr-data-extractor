export function calculateConfidence(data, requiredFields) {
  const required = requiredFields.filter(Boolean);
  if (!required.length) return 0.5;

  const filled = required.filter((field) => Boolean(data[field])).length;
  const formatBonus = [
    isPlate(data.plateNumber),
    isYear(data.manufactureYear),
    isDate(data.issuedDate || data.registrationDate),
    isDate(data.validUntil)
  ].filter(Boolean).length * 0.04;

  return Number(Math.min(0.98, filled / required.length * 0.82 + formatBonus).toFixed(2));
}

export function isPlate(value) {
  return /^\d{2}[A-Z]{1,2}-?\d{3}\.?\d{2}$/i.test(String(value || "").trim());
}

export function isYear(value) {
  return /^(19|20)\d{2}$/.test(String(value || "").trim());
}

export function isDate(value) {
  return /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(String(value || "").trim());
}
