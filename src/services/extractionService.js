import { normalizeExtractionFields } from "@/config/extractionFields";
import DocumentStrategyFactory from "@/strategies/DocumentStrategyFactory";
import { findByLabels } from "@/utils/regexHelpers";
import { extractMissingDataWithGPT } from "./gptExtractionService";

const CONFIDENCE_THRESHOLD = 0.75;

export async function extractVehicleData(rawText, requestedFields) {
  if (!rawText || rawText.trim().length < 12) {
    throw new Error("Ảnh chưa đủ rõ, vui lòng chụp lại hoặc tải ảnh khác.");
  }

  const fields = normalizeExtractionFields(requestedFields);
  const strategy = DocumentStrategyFactory.fromText(rawText);
  const regexData = applyCustomFields(rawText, fields, strategy.extractByRegex(rawText));
  const validation = strategy.validate(regexData);
  const confidence = strategy.getConfidence(regexData);
  const shouldUseGPT = !validation.valid || confidence < CONFIDENCE_THRESHOLD;

  let gptData = null;
  let gptWarning = "";

  if (shouldUseGPT) {
    try {
      gptData = await extractMissingDataWithGPT({
        rawText,
        currentData: regexData,
        requestedFields: fields,
        missingFields: validation.missingFields
      });
    } catch (error) {
      gptWarning = `Không dùng được GPT bổ sung (${error.message}). Đã trả kết quả regex để bạn kiểm tra.`;
    }
  }

  const mergedData = mergeData(regexData, gptData);
  const mergedValidation = strategy.validate(mergedData);
  const finalConfidence = Math.max(strategy.getConfidence(mergedData), Number(gptData?.confidence || 0));

  return {
    data: { ...mergedData, confidence: Number(finalConfidence.toFixed(2)) },
    requestedFields: fields,
    missingFields: mergedValidation.missingFields,
    validation: mergedValidation,
    extractionMethod: gptData ? "regex+gpt" : "regex",
    usedGpt: Boolean(gptData),
    confidenceThreshold: CONFIDENCE_THRESHOLD,
    warning: gptWarning,
    sheetName: strategy.getSheetName(),
    columns: strategy.getColumns()
  };
}

function applyCustomFields(rawText, fields, data) {
  return fields.reduce((nextData, field) => {
    if (nextData[field.key]) return nextData;
    const labels = [field.label, ...(field.aliases || [])];
    const value = findByLabels(rawText, labels);
    return value ? { ...nextData, [field.key]: value } : nextData;
  }, data);
}

function mergeData(regexData, gptData) {
  if (!gptData) return regexData;

  return Object.keys({ ...gptData, ...regexData }).reduce((merged, key) => {
    const regexValue = regexData[key];
    const gptValue = gptData[key];
    merged[key] = regexValue || gptValue || "";
    return merged;
  }, {});
}
