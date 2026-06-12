import DocumentExtractionStrategy from "./DocumentExtractionStrategy";
import { calculateConfidence } from "@/utils/confidenceCalculator";
import {
  extractDateByLabels,
  extractPlateNumber,
  extractYear,
  findByLabels
} from "@/utils/regexHelpers";

export default class VehicleRegistrationStrategy extends DocumentExtractionStrategy {
  detect(text) {
    return /phi[eế]u th[oô]ng tin xe m[aẫ]u|bi[eể]n d[aă]ng k[yý]|license plate|s[oố] khung|chassis|s[oố] (d[oộ]ng c[oơ]|m[aá]y)|engine no/i.test(text);
  }

  extractByRegex(text) {
    const manufactureRaw = findByLabels(text, [
      "Năm / Nước sản xuất",
      "Năm sản xuất",
      "Nam / Nuoc san xuat",
      "Manufacture year"
    ]);

    const data = {
      documentType: "vehicle_registration",
      plateNumber: extractPlateNumber(text),
      ownerName: findByLabels(text, ["Chủ xe", "Tên chủ xe", "Owner", "Full name"]),
      brand: findByLabels(text, ["Hãng xe", "Nhãn hiệu", "Brand", "Make"]),
      model: findByLabels(text, ["Dòng xe", "Số loại", "Model", "Type"]),
      color: findByLabels(text, ["Màu sơn", "Màu xe", "Color"]),
      manufactureYear: extractYear(manufactureRaw) || extractYear(text),
      chassisNumber: findByLabels(text, ["Số khung", "Chassis No.", "Chassis number", "VIN"]),
      engineNumber: findByLabels(text, ["Số động cơ", "Số máy", "Engine No.", "Engine number"]),
      issuedDate: extractDateByLabels(text, ["Ngày cấp", "Ngày đăng ký", "Issued date", "Registration date"]),
      validUntil: "",
      inspectionReportNumber: "",
      inspectionCenter: "",
      note: ""
    };

    return { ...data, confidence: this.getConfidence(data) };
  }

  validate(data) {
    const base = super.validate(data);
    const errors = [...base.errors];
    if (data.plateNumber && !/^\d{2}[A-Z]{1,2}-?\d{3}\.?\d{2}$/i.test(data.plateNumber)) {
      errors.push("Biển số xe chưa đúng định dạng phổ biến.");
    }
    return { ...base, valid: base.valid && errors.length === 0, errors };
  }

  getConfidence(data) {
    return calculateConfidence(data, this.getRequiredFields());
  }

  getRequiredFields() {
    return ["plateNumber", "ownerName", "brand", "model", "chassisNumber", "engineNumber"];
  }
}
