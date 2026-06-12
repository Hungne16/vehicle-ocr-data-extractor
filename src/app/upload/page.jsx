"use client";

import { useEffect, useState } from "react";
import { ExternalLink, RotateCcw, Save, X } from "lucide-react";
import AppShell from "@/components/AppShell";
import ExtractedDataForm from "@/components/ExtractedDataForm";
import ImagePreview from "@/components/ImagePreview";
import LoadingSteps from "@/components/LoadingSteps";
import ResultStatus from "@/components/ResultStatus";
import UploadBox from "@/components/UploadBox";
import { DEFAULT_EXTRACTION_FIELDS, normalizeExtractionFields } from "@/config/extractionFields";
import { resizeImageFile } from "@/utils/imageResize";
import { extractByFixedTemplate } from "@/utils/templateExtraction";
import { loadActiveSheetDestination, loadSheetDestinations } from "@/utils/sheetDestinations";

const EXTRACTION_FIELDS_STORAGE_KEY = "vehicle_ocr_extraction_fields";

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [sheetUrl, setSheetUrl] = useState("");
  const [extractionFields, setExtractionFields] = useState(DEFAULT_EXTRACTION_FIELDS);
  const [useFixedTemplate, setUseFixedTemplate] = useState(true);
  const [sheetDestinations, setSheetDestinations] = useState([]);
  const [activeDestinationId, setActiveDestinationId] = useState("");

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const saved = localStorage.getItem(EXTRACTION_FIELDS_STORAGE_KEY);
    if (saved) {
      setExtractionFields(normalizeExtractionFields(JSON.parse(saved)));
    }

    const destinations = loadSheetDestinations();
    const active = loadActiveSheetDestination();
    setSheetDestinations(destinations);
    setActiveDestinationId(active?.id || "");
  }, []);

  async function extractData() {
    if (!file) {
      setError("Vui lòng tải ảnh lên trước.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    if (useFixedTemplate) {
      try {
        const templateResult = await extractByFixedTemplate(file);
        if (Number(templateResult.data?.confidence || 0) >= 0.5) {
          setResult(templateResult);
          return;
        }
      } catch {
        // Nếu template không chạy được, tiếp tục dùng luồng OCR toàn trang.
      }
    }

    const formData = new FormData();

    let uploadFile = file;
    try {
      uploadFile = await resizeImageFile(file);
    } catch {
      uploadFile = file;
    }

    formData.append("image", uploadFile);
    formData.append("extractionFields", JSON.stringify(extractionFields));

    try {
      const response = await fetch("/api/extract", {
        method: "POST",
        body: formData
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Không thể đọc ảnh.");
      setResult(payload);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveToSheet() {
    if (!result?.data) return;
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const selectedDestination = sheetDestinations.find((item) => item.id === activeDestinationId) || null;
      const response = await fetch("/api/save-to-sheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file?.name || "",
          data: result.data,
          extractionFields: result.requestedFields || extractionFields,
          sheetDestination: selectedDestination,
          rawText: result.rawText
        })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Không thể lưu dữ liệu.");

      const record = {
        id: `${Date.now()}`,
        uploadedAt: new Date().toISOString(),
        fileName: file?.name || "",
        plateNumber: result.data.plateNumber || "",
        ownerName: result.data.ownerName || "",
        status: payload.mock ? "Đã lưu mock" : "Đã lưu"
      };
      const current = JSON.parse(localStorage.getItem("vehicle_ocr_history") || "[]");
      localStorage.setItem("vehicle_ocr_history", JSON.stringify([record, ...current].slice(0, 50)));

      setMessage(
        payload.mock
          ? "Đã lưu thử trong chế độ mô phỏng. Chưa ghi vào Google Sheets vì thiếu cấu hình service account."
          : "Đã lưu dữ liệu vào Google Sheets thành công."
      );
      setSheetUrl(payload.sheetUrl || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function resetUpload() {
    setFile(null);
    setImageUrl("");
    setResult(null);
    setError("");
    setMessage("");
    setSheetUrl("");
  }

  return (
    <AppShell>
      <div className="page-header">
        <div>
          <h1>Tải ảnh giấy tờ xe</h1>
          <p className="muted">Chọn ảnh rõ chữ để hệ thống đọc thông tin chính xác hơn.</p>
          <p className="muted">
            Đang tìm {extractionFields.length} trường thông tin. Có thể đổi trong trang Cài đặt.
          </p>
        </div>
      </div>

      {!result ? (
        <div className="dashboard-grid">
          <section className="panel">
            <UploadBox onFileSelected={setFile} error={error} setError={setError} />
            <label className="template-toggle">
              <input
                type="checkbox"
                checked={useFixedTemplate}
                onChange={(event) => setUseFixedTemplate(event.target.checked)}
              />
              <span>Dùng mẫu cố định để đọc nhanh và chính xác hơn</span>
            </label>
            <div className="button-row" style={{ marginTop: 18 }}>
              <button className="btn btn-primary" onClick={extractData} disabled={loading || !file}>
                Đọc thông tin
              </button>
              <button className="btn btn-secondary" onClick={resetUpload} disabled={loading}>
                <RotateCcw size={18} aria-hidden="true" />
                Tải ảnh khác
              </button>
            </div>
            <LoadingSteps active={loading} />
          </section>
          <section className="panel">
            <ImagePreview imageUrl={imageUrl} fileName={file?.name} />
          </section>
        </div>
      ) : (
        <div className="review-grid">
          <section className="panel">
            <ImagePreview imageUrl={imageUrl} fileName={file?.name} />
            <details className="ocr-details">
              <summary>Xem nội dung đã đọc từ ảnh</summary>
              <pre className="ocr-text">{result.rawText}</pre>
            </details>
          </section>
          <section className="panel">
            <ExtractedDataForm
              data={result.data}
              fields={result.requestedFields || extractionFields}
              missingFields={result.missingFields || []}
              onChange={(data) => setResult({ ...result, data })}
            />
            <ResultStatus result={result} />
            {sheetDestinations.length ? (
              <div className="field" style={{ marginTop: 18 }}>
                <label>Nơi lưu dữ liệu</label>
                <select value={activeDestinationId} onChange={(event) => setActiveDestinationId(event.target.value)}>
                  {sheetDestinations.map((destination) => (
                    <option value={destination.id} key={destination.id}>
                      {destination.name} - {destination.tabName}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="button-row" style={{ marginTop: 20 }}>
              <button className="btn btn-primary" onClick={saveToSheet} disabled={saving}>
                <Save size={18} aria-hidden="true" />
                {saving ? "Đang lưu..." : "Lưu vào Google Sheets"}
              </button>
              <button className="btn btn-secondary" onClick={resetUpload}>
                <RotateCcw size={18} aria-hidden="true" />
                Tải ảnh khác
              </button>
              <button className="btn btn-danger" onClick={resetUpload}>
                <X size={18} aria-hidden="true" />
                Hủy
              </button>
            </div>
            {message ? <div className="notice success">{message}</div> : null}
            {sheetUrl ? (
              <a className="btn btn-secondary" href={sheetUrl} target="_blank" rel="noreferrer" style={{ marginTop: 12 }}>
                <ExternalLink size={18} aria-hidden="true" />
                Mở Google Sheets kết quả
              </a>
            ) : null}
            {error ? <div className="notice error">{error}</div> : null}
          </section>
        </div>
      )}
    </AppShell>
  );
}
