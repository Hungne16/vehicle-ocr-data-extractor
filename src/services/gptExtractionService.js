import { normalizeExtractionFields } from "@/config/extractionFields";

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";

export function canUseGPT() {
  return Boolean(process.env.OPENAI_API_KEY) && process.env.DISABLE_GPT_FALLBACK !== "true";
}

export async function extractMissingDataWithGPT({ rawText, currentData, requestedFields, missingFields }) {
  if (!canUseGPT()) return null;

  const fields = normalizeExtractionFields(requestedFields);
  const schema = buildSchema(fields);

  const response = await fetch(OPENAI_RESPONSES_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: buildPrompt({ rawText, currentData, schema, missingFields }),
      max_output_tokens: 900
    })
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.error?.message || "GPT không bổ sung được dữ liệu.");
  }

  return parseJsonOutput(extractOutputText(payload));
}

function buildSchema(fields) {
  const dynamic = fields.reduce((acc, field) => {
    acc[field.key] = "";
    return acc;
  }, {});

  return {
    documentType: "",
    plateNumber: "",
    ownerName: "",
    brand: "",
    model: "",
    color: "",
    manufactureYear: "",
    chassisNumber: "",
    engineNumber: "",
    issuedDate: "",
    validUntil: "",
    inspectionReportNumber: "",
    inspectionCenter: "",
    note: "",
    ...dynamic,
    confidence: 0
  };
}

function buildPrompt({ rawText, currentData, schema, missingFields }) {
  return `Trích xuất dữ liệu xe từ text OCR bên dưới. Không được bịa dữ liệu. Không thấy thì để "".

Chỉ trả JSON đúng schema, không giải thích.

Các trường đang thiếu hoặc độ tin cậy thấp: ${missingFields.join(", ") || "không rõ"}

Dữ liệu regex đã đọc được:
${JSON.stringify(currentData, null, 2)}

Schema cần trả:
${JSON.stringify(schema, null, 2)}

Text OCR:
${rawText}`;
}

function extractOutputText(payload) {
  if (payload.output_text) return payload.output_text;

  return (payload.output || [])
    .flatMap((item) => item.content || [])
    .map((content) => content.text || "")
    .filter(Boolean)
    .join("\n");
}

function parseJsonOutput(text) {
  const cleaned = String(text || "")
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error("GPT trả về kết quả không phải JSON hợp lệ.");
  }
}
