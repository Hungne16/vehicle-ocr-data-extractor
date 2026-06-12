import { spawn } from "child_process";
import { promises as fs } from "fs";
import os from "os";
import path from "path";
import BaseOCRService from "./baseOcrService";

export default class PaddleOCRService extends BaseOCRService {
  async readText(file) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const tempPath = path.join(os.tmpdir(), `vehicle-ocr-${Date.now()}-${safeName(file.name)}`);

    await fs.writeFile(tempPath, buffer);

    try {
      const result = await runPaddleScript(tempPath);
      const text = result.text?.trim() || "";

      if (!text) {
        throw new Error("PaddleOCR không đọc được nội dung. Vui lòng thử ảnh rõ hơn.");
      }

      return text;
    } finally {
      await fs.unlink(tempPath).catch(() => {});
    }
  }
}

function runPaddleScript(imagePath) {
  const python = process.env.PADDLEOCR_PYTHON || "python";
  const scriptPath = path.join(process.cwd(), "tools", "paddle_ocr.py");

  return new Promise((resolve, reject) => {
    const child = spawn(python, [scriptPath, imagePath], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        FLAGS_enable_pir_api: process.env.FLAGS_enable_pir_api || "0",
        FLAGS_enable_pir_in_executor: process.env.FLAGS_enable_pir_in_executor || "0"
      },
      windowsHide: true
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString("utf8");
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
    });

    child.on("error", reject);
    child.on("close", (code) => {
      const lastJsonLine = stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .reverse()
        .find((line) => line.startsWith("{") && line.endsWith("}"));

      if (!lastJsonLine) {
        reject(new Error(stderr || stdout || `PaddleOCR exited with code ${code}`));
        return;
      }

      try {
        const parsed = JSON.parse(lastJsonLine);
        if (!parsed.ok) {
          reject(new Error(parsed.error || stderr || "PaddleOCR failed"));
          return;
        }
        resolve(parsed);
      } catch (error) {
        reject(new Error(`Không đọc được kết quả PaddleOCR: ${error.message}`));
      }
    });
  });
}

function safeName(name = "image.jpg") {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}
