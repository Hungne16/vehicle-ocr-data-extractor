import DocumentExtractionStrategy from "./DocumentExtractionStrategy";
import { calculateConfidence } from "@/utils/confidenceCalculator";
import { extractDateByLabels, extractPlateNumber, findByLabels } from "@/utils/regexHelpers";

export default class VehicleInsuranceStrategy extends DocumentExtractionStrategy {
  detect(text) {
    return /b[aả]o hi[eể]m|insurance|policy|ng[aà]y b[aắ]t [dđ][aầ]u|ng[aà]y h[eế]t h[aạ]n/i.test(text);
  }

  extractByRegex(text) {
    const insurer = findByLabels(text, ["Công ty bảo hiểm", "Insurance company", "Insurer"]);
    const data = {
      documentType: "vehicle_insurance",
      plateNumber: extractPlateNumber(text),
      ownerName: findByLabels(text, ["Chủ xe", "Người được bảo hiểm", "Owner", "Insured"]),
      brand: "",
      model: "",
      color: "",
      manufactureYear: "",
      chassisNumber: findByLabels(text, ["Số khung", "Chassis No.", "VIN"]),
      engineNumber: findByLabels(text, ["Số động cơ", "Số máy", "Engine No."]),
      issuedDate: extractDateByLabels(text, ["Ngày bắt đầu", "Start date", "Issued date"]),
      validUntil: extractDateByLabels(text, ["Ngày hết hạn", "Valid until", "Expiry date"]),
      inspectionReportNumber: "",
      inspectionCenter: "",
      note: insurer ? `Công ty bảo hiểm: ${insurer}` : ""
    };

    return { ...data, confidence: this.getConfidence(data) };
  }

  getConfidence(data) {
    return calculateConfidence(data, this.getRequiredFields());
  }

  getRequiredFields() {
    return ["plateNumber", "ownerName", "issuedDate", "validUntil"];
  }
}
