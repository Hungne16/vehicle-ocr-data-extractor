export default function ResultStatus({ result }) {
  if (!result) return null;

  const missingFields = result.missingFields || [];
  const confidence = Number(result.data?.confidence || 0);
  const readableMethod = result.extractionMethod === "regex+gpt"
    ? "Đã phân tích bằng quy tắc và bổ sung bằng GPT"
    : "Đã phân tích bằng quy tắc, không tốn GPT";

  return (
    <div className={`result-status ${missingFields.length ? "needs-review" : "ok"}`}>
      <strong>Độ tin cậy: {Math.round(confidence * 100)}%</strong>
      <span>{readableMethod}</span>
      <span>Nguồn đọc thông tin: {readProvider(result.provider)}</span>
      {missingFields.length ? (
        <span>Còn thiếu {missingFields.length} trường, vui lòng kiểm tra các ô được tô màu.</span>
      ) : (
        <span>Dữ liệu cơ bản đã đủ, bạn vẫn nên kiểm tra lại trước khi lưu.</span>
      )}
      {result.warning ? <span>{result.warning}</span> : null}
    </div>
  );
}

function readProvider(provider) {
  if (provider === "mock") return "Dữ liệu mẫu";
  if (provider === "paddle") return "PaddleOCR";
  return "OCR miễn phí";
}
