import VehicleRegistrationStrategy from "./VehicleRegistrationStrategy";

export default class DefaultVehicleDocumentStrategy extends VehicleRegistrationStrategy {
  detect() {
    return true;
  }

  extractByRegex(text) {
    const data = super.extractByRegex(text);
    return {
      ...data,
      documentType: "unknown_vehicle_document",
      note: data.note || "Chưa xác định chắc chắn loại giấy tờ.",
      confidence: Math.min(data.confidence, 0.58)
    };
  }
}
