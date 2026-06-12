import { google } from "googleapis";
import DocumentStrategyFactory from "@/strategies/DocumentStrategyFactory";
import { DEFAULT_EXTRACTION_FIELDS, normalizeExtractionFields } from "@/config/extractionFields";

export function buildSheetRow({ fileName, data, extractionFields = DEFAULT_EXTRACTION_FIELDS }) {
  const note = buildNoteWithCustomFields(data, extractionFields);

  return [
    new Date().toISOString(),
    fileName,
    data.documentType || "",
    data.plateNumber || "",
    data.ownerName || "",
    data.brand || "",
    data.model || "",
    data.color || "",
    data.manufactureYear || "",
    data.chassisNumber || "",
    data.engineNumber || "",
    data.issuedDate || data.registrationDate || "",
    data.validUntil || "",
    data.inspectionReportNumber || "",
    data.inspectionCenter || "",
    note,
    "Đã lưu"
  ];
}

export async function appendVehicleRecord({ fileName, data, extractionFields, sheetDestination }) {
  const sheetId = normalizeSheetId(sheetDestination?.sheetId || process.env.GOOGLE_SHEET_ID);
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const strategy = DocumentStrategyFactory.fromDocumentType(data.documentType);
  const sheetName = sheetDestination?.tabName || strategy.getSheetName();
  const values = [buildSheetRow({ fileName, data, extractionFields })];

  if (!sheetId || !clientEmail || !privateKey) {
    return {
      mock: true,
      sheetName,
      values,
      sheetUrl: buildSheetUrl(sheetId)
    };
  }

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"]
  });

  const sheets = google.sheets({ version: "v4", auth });
  await ensureSheetExists(sheets, sheetId, sheetName);
  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: `${quoteSheetName(sheetName)}!A:Q`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values }
  });

  return {
    mock: false,
    sheetName,
    values,
    sheetUrl: buildSheetUrl(sheetId)
  };
}

function normalizeSheetId(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";

  const match = raw.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match?.[1]) return match[1];

  return raw;
}

function buildSheetUrl(sheetId) {
  return sheetId ? `https://docs.google.com/spreadsheets/d/${sheetId}/edit` : "";
}

function quoteSheetName(sheetName) {
  return `'${String(sheetName || "Vehicle Records").replace(/'/g, "''")}'`;
}

async function ensureSheetExists(sheets, spreadsheetId, sheetName) {
  const spreadsheet = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets.properties.title"
  });

  const exists = spreadsheet.data.sheets?.some((sheet) => sheet.properties?.title === sheetName);
  if (exists) return;

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          addSheet: {
            properties: {
              title: sheetName
            }
          }
        }
      ]
    }
  });
}

function buildNoteWithCustomFields(data, extractionFields) {
  const standardKeys = new Set(DEFAULT_EXTRACTION_FIELDS.map((field) => field.key));
  const customNotes = normalizeExtractionFields(extractionFields)
    .filter((field) => !standardKeys.has(field.key))
    .map((field) => {
      const value = data[field.key];
      return value ? `${field.label}: ${value}` : "";
    })
    .filter(Boolean);

  return [data.note, ...customNotes].filter(Boolean).join(" | ");
}
