import { NextResponse } from "next/server";
import { extractVehicleData } from "@/services/extractionService";
import { readImageText } from "@/services/ocrService";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from "@/utils/validators";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || typeof file === "string") {
      return NextResponse.json({ message: "Vui lòng tải ảnh lên." }, { status: 400 });
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return NextResponse.json({ message: "Chỉ hỗ trợ ảnh JPG, JPEG hoặc PNG." }, { status: 400 });
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return NextResponse.json({ message: "Ảnh vượt quá 5MB. Vui lòng chọn ảnh nhỏ hơn." }, { status: 400 });
    }

    const requestedFields = parseRequestedFields(formData.get("extractionFields"));
    const rawText = await readImageText(file);
    const extraction = await extractVehicleData(rawText, requestedFields);

    return NextResponse.json({
      fileName: file.name,
      rawText,
      provider: process.env.USE_MOCK_OCR === "true" ? "mock" : process.env.OCR_ENGINE || "tesseract",
      ...extraction
    });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Không thể đọc thông tin từ ảnh." },
      { status: 500 }
    );
  }
}

function parseRequestedFields(value) {
  if (!value || typeof value !== "string") return undefined;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}
