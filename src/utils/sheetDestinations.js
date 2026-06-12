export const SHEET_DESTINATIONS_KEY = "vehicle_ocr_sheet_destinations";
export const ACTIVE_SHEET_DESTINATION_KEY = "vehicle_ocr_active_sheet_destination";

export function normalizeSheetId(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";

  const match = raw.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match?.[1]) return match[1];

  return raw;
}

export function buildSheetUrl(sheetId) {
  const id = normalizeSheetId(sheetId);
  return id ? `https://docs.google.com/spreadsheets/d/${id}/edit` : "";
}

export function createSheetDestination({ name, sheetUrl, tabName }) {
  const sheetId = normalizeSheetId(sheetUrl);
  return {
    id: `${Date.now()}`,
    name: name?.trim() || "Google Sheet",
    sheetId,
    tabName: tabName?.trim() || "Vehicle Records"
  };
}

export function loadSheetDestinations() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(SHEET_DESTINATIONS_KEY) || "[]");
  } catch {
    localStorage.removeItem(SHEET_DESTINATIONS_KEY);
    return [];
  }
}

export function saveSheetDestinations(destinations) {
  localStorage.setItem(SHEET_DESTINATIONS_KEY, JSON.stringify(destinations));
}

export function loadActiveSheetDestination() {
  const destinations = loadSheetDestinations();
  if (!destinations.length) return null;

  const activeId = localStorage.getItem(ACTIVE_SHEET_DESTINATION_KEY);
  return destinations.find((item) => item.id === activeId) || destinations[0];
}
