export const DEFAULT_EXTRACTION_FIELDS = [
  {
    key: "documentType",
    label: "Loại giấy tờ",
    aliases: ["Loai giay to", "Document type", "Giấy đăng ký", "Giấy kiểm định", "Bảo hiểm"]
  },
  {
    key: "plateNumber",
    label: "Biển số xe",
    aliases: ["Bien so", "Biển kiểm soát", "Plate", "Registration number"]
  },
  {
    key: "ownerName",
    label: "Chủ xe",
    aliases: ["Chu xe", "Tên chủ xe", "Owner", "Người được bảo hiểm"]
  },
  {
    key: "brand",
    label: "Hãng xe",
    aliases: ["Hang xe", "Nhãn hiệu", "Nhan hieu", "Brand", "Make"]
  },
  {
    key: "model",
    label: "Dòng xe / Số loại",
    aliases: ["Dong xe", "Dòng xe", "So loai", "Số loại", "Model"]
  },
  {
    key: "color",
    label: "Màu sơn",
    aliases: ["Mau son", "Màu xe", "Color"]
  },
  {
    key: "manufactureYear",
    label: "Năm sản xuất",
    aliases: ["Nam san xuat", "Năm SX", "Year", "Manufacture year"]
  },
  {
    key: "chassisNumber",
    label: "Số khung",
    aliases: ["So khung", "Chassis", "VIN", "Frame number"]
  },
  {
    key: "engineNumber",
    label: "Số máy",
    aliases: ["So may", "Engine", "Engine number"]
  },
  {
    key: "registrationDate",
    label: "Ngày đăng ký",
    aliases: ["Ngay dang ky", "Ngày cấp", "Registration date", "Issued date"]
  },
  {
    key: "note",
    label: "Ghi chú",
    aliases: ["Ghi chu", "Note", "Remark"]
  }
];

export function normalizeExtractionFields(fields) {
  if (!Array.isArray(fields) || fields.length === 0) return DEFAULT_EXTRACTION_FIELDS;

  return fields
    .map((field) => {
      if (typeof field === "string") {
        return createCustomExtractionField(field);
      }

      return {
        key: field.key || createFieldKey(field.label),
        label: field.label || field.key || "",
        aliases: Array.isArray(field.aliases) ? field.aliases : []
      };
    })
    .filter((field) => field.key && field.label);
}

export function fieldsToText(fields) {
  return normalizeExtractionFields(fields)
    .map((field) => field.label)
    .join("\n");
}

export function fieldsFromText(value) {
  const labels = String(value || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return labels.map((label) => {
    const defaultField = DEFAULT_EXTRACTION_FIELDS.find(
      (field) => field.label.toLowerCase() === label.toLowerCase()
    );
    return defaultField || createCustomExtractionField(label);
  });
}

export function createCustomExtractionField(label) {
  return {
    key: createFieldKey(label),
    label,
    aliases: []
  };
}

export function createFieldKey(label) {
  const normalized = removeVietnameseTone(label)
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((part, index) => {
      const lower = part.toLowerCase();
      if (index === 0) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join("");

  return normalized || `field${Date.now()}`;
}

export function removeVietnameseTone(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}
