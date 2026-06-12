import { Loader2 } from "lucide-react";

const steps = [
  "Đang tải ảnh",
  "Đang đọc thông tin",
  "Đang phân tích dữ liệu",
  "Đang chuẩn bị kết quả"
];

export default function LoadingSteps({ active }) {
  if (!active) return null;

  return (
    <div className="loading-steps" aria-live="polite">
      {steps.map((step) => (
        <div className="loading-step" key={step}>
          <Loader2 className="spinner" size={18} aria-hidden="true" />
          <span>{step}</span>
        </div>
      ))}
    </div>
  );
}
