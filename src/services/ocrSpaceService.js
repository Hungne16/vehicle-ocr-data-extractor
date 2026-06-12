import BaseOCRService from "./baseOcrService";

const OCR_SPACE_URL = "https://api.ocr.space/parse/image";

export default class OCRSpaceService extends BaseOCRService {
  async readText(file) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const formData = new FormData();
    const blob = new Blob([buffer], { type: file.type || "image/jpeg" });

    formData.append("file", blob, file.name || "image.jpg");
    formData.append("language", process.env.OCR_SPACE_LANGUAGE || "eng");
    formData.append("isOverlayRequired", "false");
    formData.append("detectOrientation", "true");
    formData.append("scale", "true");
    formData.append("OCREngine", process.env.OCR_SPACE_ENGINE || "2");

    const response = await fetch(OCR_SPACE_URL, {
      method: "POST",
      headers: {
        apikey: process.env.OCR_SPACE_API_KEY || "helloworld"
      },
      body: formData
    });

    const payload = await response.json();

    if (!response.ok || payload.IsErroredOnProcessing) {
      const message = Array.isArray(payload.ErrorMessage)
        ? payload.ErrorMessage.join(" ")
        : payload.ErrorMessage || "OCR.space không xử lý được ảnh.";
      throw new Error(message);
    }

    const text = (payload.ParsedResults || [])
      .map((item) => item.ParsedText || "")
      .join("\n")
      .trim();

    if (!text) {
      throw new Error("OCR.space không đọc được nội dung. Vui lòng thử ảnh rõ hơn.");
    }

    return text;
  }
}
