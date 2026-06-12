import { createWorker } from "tesseract.js";
import BaseOCRService from "./baseOcrService";

let workerPromise;
let workerBusy = Promise.resolve();

export default class TesseractOCRService extends BaseOCRService {
  async readText(file) {
    const buffer = Buffer.from(await file.arrayBuffer());
    return runQueued(async () => {
      const worker = await getWorker();
      const result = await worker.recognize(buffer);
      const text = result?.data?.text?.trim() || "";
      if (!text) {
        throw new Error("Ảnh chưa đủ rõ, vui lòng chụp lại hoặc tải ảnh khác.");
      }
      return text;
    });
  }
}

async function getWorker() {
  if (!workerPromise) {
    workerPromise = createWorker(process.env.TESSERACT_LANG || "eng").then(async (worker) => {
      await worker.setParameters({
        preserve_interword_spaces: "1"
      });
      return worker;
    });
  }

  return workerPromise;
}

function runQueued(task) {
  const run = workerBusy.then(task, task);
  workerBusy = run.catch(() => {});
  return run;
}
