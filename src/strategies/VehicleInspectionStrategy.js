import DocumentExtractionStrategy from "./DocumentExtractionStrategy";
import { calculateConfidence } from "@/utils/confidenceCalculator";
import { extractDateByLabels, extractPlateNumber, findByLabels } from "@/utils/regexHelpers";

export default class VehicleInspectionStrategy extends DocumentExtractionStrategy {
  detect(text) {
    return /ki[eể]m d[iị]nh|inspection report|valid until|h[aạ]n ki[eể]m d[iị]nh|trung t[aâ]m ki[eể]m d[iị]nh|s[oố] phi[eế]u/i.test(text);
  }

  extractByRegex(text) {
    const data = {
      documentType: "vehicle_inspection",
      plateNumber: extractPlateNumber(text),
      ownerName: findByLabels(text, ["Chủ xe", "Owner"]),
      brand: findByLabels(text, ["Hãng xe", "Nhãn hiệu", "Brand", "Make"]),
      model: findByLabels(text, ["Dòng xe", "Số loại", "Model", "Type"]),
      color: "",
      manufactureYear: "",
      chassisNumber: findByLabels(text, ["Số khung", "Chassis No.", "VIN"]),
      engineNumber: findByLabels(text, ["Số động cơ", "Số máy", "Engine No."]),
      issuedDate: extractDateByLabels(text, ["Ngày kiểm định", "Inspection date", "Issued date"]),
      validUntil: extractDateByLabels(text, ["Hạn kiểm định", "Valid until", "Expiry date"]),
      inspectionReportNumber: findByLabels(text, ["Số phiếu kiểm định", "Số tem kiểm định", "Inspection report number"]),
      inspectionCenter: findByLabels(text, ["Trung tâm kiểm định", "Inspection center", "Center"]),
      note: ""
    };

    return { ...data, confidence: this.getConfidence(data) };
  }

  getConfidence(data) {
    return calculateConfidence(data, this.getRequiredFields());
  }

  getRequiredFields() {
    return ["plateNumber", "issuedDate", "validUntil", "inspectionReportNumber", "inspectionCenter"];
  }
}
