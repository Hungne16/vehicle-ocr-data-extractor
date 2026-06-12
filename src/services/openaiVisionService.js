import { normalizeExtractionFields } from "@/config/extractionFields";

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";

export function hasOpenAIKey() {
  return Boolean(process.env.OPENAI_API_KEY);
}

export async function extractVehicleDataFromImage(file, requestedFields) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Chưa cấu hình OPENAI_API_KEY trong file .env.");
  }

  const fields = normalizeExtractionFields(requestedFields);
  const dataUrl = await fileToDataUrl(file);
  const response = await fetch(OPENAI_RESPONSES_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: buildPrompt(fields)
            },
            {
              type: "input_image",
              image_url: dataUrl
            }
          ]
        }
      ],
      max_output_tokens: 1800
    })
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload?.error?.message || "OpenAI API không xử lý được ảnh.");
  }

  const outputText = extractOutputText(payload);
  const parsed = parseJsonOutput(outputText);

  return {
    rawText: parsed.rawText || outputText,
    data: normalizeModelData(parsed.data || parsed, fields),
    requestedFields: fields,
    provider: "openai"
  };
}

async function fileToDataUrl(file) {
  const buffer = Buffer.from(await file.arrayBuffer());
  return `data:${file.type};base64,${buffer.toString("base64")}`;
}

function buildPrompt(fields) {
  const fieldList = fields.map((field) => `- ${field.key}: ${field.label}`).join("\n");
  const jsonShape = fields.map((field) => `"${field.key}": ""`).join(",\n    ");

  return `Bạn là hệ thống đọc giấy tờ xe Việt Nam từ ảnh.

Nhiệm vụ:
1. Đọc toàn bộ chữ nhìn thấy trong ảnh.
2. Trích xuất chính xác các trường người dùng yêu cầu.
3. Không được tự đoán. Nếu không thấy hoặc không chắc thì để chuỗi rỗng "".
4. Biển số xe phải được đọc rất cẩn thận. Giữ đúng chữ cái, số, dấu gạch ngang và dấu chấm nếu có. Ví dụ: 30A-123.45, 51F-678.90.
5. Không nhầm biển số xe với số khung, số máy, số tem, số hồ sơ hoặc mã giấy tờ.
6. Nếu có nhiều biển số, chọn biển số chính của xe trên giấy tờ.

Các trường cần trả về:
${fieldList}

Chỉ trả JSON hợp lệ, không kèm giải thích:
{
  "rawText": "toàn bộ nội dung đọc được từ ảnh",
  "data": {
    ${jsonShape},
    "confidence": 0.0
  }
}`;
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
    throw new Error("OpenAI đã trả về kết quả không phải JSON hợp lệ.");
  }
}

function normalizeModelData(data, fields) {
  const normalized = fields.reduce((acc, field) => {
    acc[field.key] = data?.[field.key] == null ? "" : String(data[field.key]).trim();
    return acc;
  }, {});

  return {
    ...normalized,
    confidence: Number(data?.confidence || 0)
  };
}
