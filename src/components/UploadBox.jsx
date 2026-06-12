"use client";

import { UploadCloud } from "lucide-react";
import { validateImageFile } from "@/utils/validators";

export default function UploadBox({ onFileSelected, error, setError }) {
  function handleFile(file) {
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.message);
      return;
    }
    setError("");
    onFileSelected(file);
  }

  function handleDrop(event) {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <label
      className="upload-box"
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
    >
      <UploadCloud size={42} color="#1d6fe8" aria-hidden="true" />
      <strong>Kéo thả ảnh vào đây hoặc chọn ảnh từ máy</strong>
      <span className="muted">Hỗ trợ JPG, JPEG, PNG. Dung lượng tối đa 5MB.</span>
      <span className="btn btn-primary">Tải ảnh lên</span>
      <input
        type="file"
        accept="image/jpeg,image/png"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      {error ? <span className="notice error">{error}</span> : null}
    </label>
  );
}
