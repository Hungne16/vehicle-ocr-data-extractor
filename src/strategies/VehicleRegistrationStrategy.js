import DocumentExtractionStrategy from "./DocumentExtractionStrategy";
import { extractVehicleSampleFormData } from "@/utils/sampleFormParser";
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
    const sampleData = extractVehicleSampleFormData(text);
    const manufactureRaw = findByLabels(text, [
      "Năm / Nước sản xuất",
      "Nam / Nuoc san xuat",
      "Năm sản xuất",
      "Nam san xuat",
      "Nam / Nuoc san xuat",
      "Manufacture year"
    ]);

    const data = {
      documentType: "vehicle_registration",
      plateNumber: sampleData.plateNumber || extractPlateNumber(text),
      ownerName: sampleData.ownerName || findByLabels(text, ["Chủ xe", "Chu xe", "Tên chủ xe", "Ten chu xe", "Owner", "Full name"]),
      brand: sampleData.brand || findByLabels(text, ["Hãng xe", "Hang xe", "Nhãn hiệu", "Nhan hieu", "Brand", "Make"]),
      model: sampleData.model || findByLabels(text, ["Dòng xe", "Dong xe", "Số loại", "So loai", "Model", "Type"]),
      color: sampleData.color || findByLabels(text, ["Màu sơn", "Mau son", "Màu xe", "Mau xe", "Color"]),
      manufactureYear: sampleData.manufactureYear || extractYear(manufactureRaw) || extractYear(text),
      chassisNumber: sampleData.chassisNumber || findByLabels(text, ["Số khung", "So khung", "Chassis No.", "Chassis number", "VIN"]),
      engineNumber: sampleData.engineNumber || findByLabels(text, ["Số động cơ", "So dong co", "Số máy", "So may", "Engine No.", "Engine number"]),
      issuedDate: sampleData.issuedDate || extractDateByLabels(text, ["Ngày cấp", "Ngay cap", "Ngày đăng ký", "Ngay dang ky", "Issued date", "Registration date"]),
      validUntil: "",
      inspectionReportNumber: "",
      inspectionCenter: "",
      note: sampleData.note || ""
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
