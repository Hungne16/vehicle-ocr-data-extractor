import crypto from "crypto";
import MockOCRService from "./mockOcrService";
import OCRSpaceService from "./ocrSpaceService";
import PaddleOCRService from "./paddleOcrService";
import TesseractOCRService from "./tesseractOcrService";

const ocrCache = new Map();

export async function readImageText(file) {
  if (!file) {
    throw new Error("Không tìm thấy ảnh cần đọc thông tin.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const hash = crypto.createHash("sha256").update(buffer).digest("hex");
  if (ocrCache.has(hash)) return ocrCache.get(hash);

  const service = createOCRService();
  const text = await readWithFallback(service, fileFromBuffer(file, buffer));
  ocrCache.set(hash, text);
  return text;
}

export function createOCRService() {
  const engine = (process.env.OCR_ENGINE || "tesseract").toLowerCase();
  const mockMode = process.env.USE_MOCK_OCR === "true";

  if (mockMode || engine === "mock") return new MockOCRService();
  if (engine === "ocrspace") return new OCRSpaceService();
  if (engine === "paddle") return new PaddleOCRService();
  return new TesseractOCRService();
}

function fileFromBuffer(file, buffer) {
  return {
    name: file.name,
    type: file.type,
    size: file.size,
    arrayBuffer: async () => buffer
  };
}

async function readWithFallback(service, file) {
  try {
    return await service.readText(file);
  } catch (error) {
    const engine = (process.env.OCR_ENGINE || "tesseract").toLowerCase();
    if (!["paddle", "ocrspace"].includes(engine)) throw error;

    console.warn(`${engine} OCR failed, falling back to Tesseract: ${error.message}`);
    const fallback = new TesseractOCRService();
    return fallback.readText(file);
  }
}
