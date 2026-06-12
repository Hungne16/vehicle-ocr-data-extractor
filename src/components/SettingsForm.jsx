"use client";

import { useEffect, useState } from "react";
import { Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import {
  DEFAULT_EXTRACTION_FIELDS,
  createCustomExtractionField,
  fieldsFromText,
  fieldsToText,
  normalizeExtractionFields
} from "@/config/extractionFields";
import {
  ACTIVE_SHEET_DESTINATION_KEY,
  buildSheetUrl,
  createSheetDestination,
  loadSheetDestinations,
  saveSheetDestinations
} from "@/utils/sheetDestinations";

const STORAGE_KEY = "vehicle_ocr_extraction_fields";

export default function SettingsForm() {
  const [fields, setFields] = useState(DEFAULT_EXTRACTION_FIELDS);
  const [quickText, setQuickText] = useState(fieldsToText(DEFAULT_EXTRACTION_FIELDS));
  const [newField, setNewField] = useState("");
  const [message, setMessage] = useState("");
  const [destinations, setDestinations] = useState([]);
  const [activeDestinationId, setActiveDestinationId] = useState("");
  const [destinationForm, setDestinationForm] = useState({
    name: "",
    sheetUrl: "",
    tabName: "Vehicle Records"
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const normalized = normalizeExtractionFields(JSON.parse(saved));
        setFields(normalized);
        setQuickText(fieldsToText(normalized));
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      setFields(DEFAULT_EXTRACTION_FIELDS);
      setQuickText(fieldsToText(DEFAULT_EXTRACTION_FIELDS));
    }

    const savedDestinations = loadSheetDestinations();
    setDestinations(savedDestinations);
    setActiveDestinationId(localStorage.getItem(ACTIVE_SHEET_DESTINATION_KEY) || savedDestinations[0]?.id || "");
  }, []);

  function saveFields(nextFields = fields) {
    const normalized = normalizeExtractionFields(nextFields);
    setFields(normalized);
    setQuickText(fieldsToText(normalized));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    setMessage("Đã lưu danh sách trường cần trích xuất.");
  }

  function applyQuickText() {
    saveFields(fieldsFromText(quickText));
  }

  function addField() {
    const label = newField.trim();
    if (!label) return;

    const exists = fields.some((field) => field.label.toLowerCase() === label.toLowerCase());
    if (exists) {
      setMessage("Trường này đã có trong danh sách.");
      return;
    }

    const nextFields = [...fields, createCustomExtractionField(label)];
    setNewField("");
    saveFields(nextFields);
  }

  function removeField(key) {
    saveFields(fields.filter((field) => field.key !== key));
  }

  function updateAliases(key, value) {
    setFields((current) =>
      current.map((field) =>
        field.key === key
          ? {
              ...field,
              aliases: value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean)
            }
          : field
      )
    );
  }

  function resetDefaults() {
    saveFields(DEFAULT_EXTRACTION_FIELDS);
  }

  function addDestination() {
    const destination = createSheetDestination(destinationForm);
    if (!destination.sheetId) {
      setMessage("Vui lòng dán link Google Sheet hoặc Sheet ID.");
      return;
    }

    const next = [...destinations, destination];
    setDestinations(next);
    saveSheetDestinations(next);
    localStorage.setItem(ACTIVE_SHEET_DESTINATION_KEY, destination.id);
    setActiveDestinationId(destination.id);
    setDestinationForm({ name: "", sheetUrl: "", tabName: "Vehicle Records" });
    setMessage("Đã thêm nơi lưu dữ liệu.");
  }

  function removeDestination(id) {
    const next = destinations.filter((item) => item.id !== id);
    setDestinations(next);
    saveSheetDestinations(next);

    if (activeDestinationId === id) {
      const nextActive = next[0]?.id || "";
      setActiveDestinationId(nextActive);
      if (nextActive) {
        localStorage.setItem(ACTIVE_SHEET_DESTINATION_KEY, nextActive);
      } else {
        localStorage.removeItem(ACTIVE_SHEET_DESTINATION_KEY);
      }
    }
  }

  function chooseDestination(id) {
    setActiveDestinationId(id);
    localStorage.setItem(ACTIVE_SHEET_DESTINATION_KEY, id);
  }

  return (
    <div className="form-grid">
      <section className="settings-section">
        <h2>Nơi lưu dữ liệu</h2>
        <p className="muted">Dán link Google Sheet, đặt tên dễ nhớ, rồi chọn nơi lưu mặc định.</p>
        <div className="destination-grid">
          <div className="field">
            <label>Tên dễ nhớ</label>
            <input
              value={destinationForm.name}
              placeholder="Ví dụ: Chi nhánh Hà Nội"
              onChange={(event) => setDestinationForm({ ...destinationForm, name: event.target.value })}
            />
          </div>
          <div className="field">
            <label>Link Google Sheet</label>
            <input
              value={destinationForm.sheetUrl}
              placeholder="Dán link Google Sheet vào đây"
              onChange={(event) => setDestinationForm({ ...destinationForm, sheetUrl: event.target.value })}
            />
          </div>
          <div className="field">
            <label>Tên tab</label>
            <input
              value={destinationForm.tabName}
              onChange={(event) => setDestinationForm({ ...destinationForm, tabName: event.target.value })}
            />
          </div>
          <button className="btn btn-primary" type="button" onClick={addDestination}>
            <Plus size={18} aria-hidden="true" />
            Thêm nơi lưu
          </button>
        </div>

        <div className="settings-fields">
          {destinations.length ? destinations.map((destination) => (
            <div className="settings-field-row" key={destination.id}>
              <label className="destination-choice">
                <input
                  type="radio"
                  checked={activeDestinationId === destination.id}
                  onChange={() => chooseDestination(destination.id)}
                />
                <span>
                  <strong>{destination.name}</strong>
                  <span className="muted">Tab: {destination.tabName}</span>
                </span>
              </label>
              <a className="btn btn-secondary" href={buildSheetUrl(destination.sheetId)} target="_blank" rel="noreferrer">
                Mở Sheet
              </a>
              <button className="icon-button" type="button" title="Xóa nơi lưu" onClick={() => removeDestination(destination.id)}>
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </div>
          )) : <p className="muted">Chưa có nơi lưu nào. Nếu không thêm, app dùng cấu hình trong file .env.</p>}
        </div>
      </section>

      <div className="field">
        <label>Nhập nhanh các thông tin cần đọc</label>
        <textarea
          className="quick-fields-textarea"
          value={quickText}
          onChange={(event) => setQuickText(event.target.value)}
          placeholder={"Mỗi dòng là một trường, ví dụ:\nBiển số xe\nChủ xe\nSố khung\nSố máy"}
        />
      </div>
      <div className="button-row">
        <button className="btn btn-primary" type="button" onClick={applyQuickText}>
          <Save size={18} aria-hidden="true" />
          Lưu danh sách này
        </button>
        <button className="btn btn-secondary" type="button" onClick={resetDefaults}>
          <RotateCcw size={18} aria-hidden="true" />
          Khôi phục mặc định
        </button>
      </div>

      <div className="field">
        <label>Thêm một trường riêng</label>
        <div className="inline-input">
          <input
            value={newField}
            placeholder="Ví dụ: Dung tích xi lanh, Số tem kiểm định..."
            onChange={(event) => setNewField(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addField();
              }
            }}
          />
          <button className="btn btn-primary" type="button" onClick={addField}>
            <Plus size={18} aria-hidden="true" />
            Thêm
          </button>
        </div>
      </div>

      <div className="settings-fields">
        {fields.map((field) => (
          <div className="settings-field-row" key={field.key}>
            <div>
              <strong>{field.label}</strong>
              <span className="muted">Mã: {field.key}</span>
            </div>
            <input
              value={(field.aliases || []).join(", ")}
              aria-label={`Từ khóa nhận diện cho ${field.label}`}
              placeholder="Từ khóa phụ, cách nhau bằng dấu phẩy"
              onChange={(event) => updateAliases(field.key, event.target.value)}
            />
            <button
              className="icon-button"
              type="button"
              title="Xóa trường"
              onClick={() => removeField(field.key)}
            >
              <Trash2 size={18} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      <button className="btn btn-primary" type="button" onClick={() => saveFields()}>
        <Save size={18} aria-hidden="true" />
        Lưu cả từ khóa phụ
      </button>

      {message ? <div className="notice success">{message}</div> : null}
    </div>
  );
}
