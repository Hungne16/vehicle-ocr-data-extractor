"use client";

import { DEFAULT_EXTRACTION_FIELDS, normalizeExtractionFields } from "@/config/extractionFields";

export default function ExtractedDataForm({
  data,
  fields = DEFAULT_EXTRACTION_FIELDS,
  missingFields = [],
  onChange
}) {
  const normalizedFields = normalizeExtractionFields(fields);
  const missing = new Set(missingFields);

  function updateField(field, value) {
    onChange({ ...data, [field]: value });
  }

  return (
    <div className="form-grid">
      {normalizedFields.map((field) => {
        const isMissing = missing.has(field.key) && !data?.[field.key];
        return (
          <div className={`field ${isMissing ? "field-missing" : ""}`} key={field.key}>
            <label htmlFor={field.key}>{field.label}</label>
            <input
              id={field.key}
              value={data?.[field.key] || ""}
              onChange={(event) => updateField(field.key, event.target.value)}
            />
          </div>
        );
      })}
    </div>
  );
}
