import DefaultVehicleDocumentStrategy from "./DefaultVehicleDocumentStrategy";
import VehicleInspectionStrategy from "./VehicleInspectionStrategy";
import VehicleInsuranceStrategy from "./VehicleInsuranceStrategy";
import VehicleRegistrationStrategy from "./VehicleRegistrationStrategy";

const strategies = [
  new VehicleRegistrationStrategy(),
  new VehicleInspectionStrategy(),
  new VehicleInsuranceStrategy()
];

export default class DocumentStrategyFactory {
  static fromText(text) {
    return strategies.find((strategy) => strategy.detect(text)) || new DefaultVehicleDocumentStrategy();
  }

  static fromDocumentType(documentType) {
    if (documentType === "vehicle_inspection") return new VehicleInspectionStrategy();
    if (documentType === "vehicle_insurance") return new VehicleInsuranceStrategy();
    if (documentType === "vehicle_registration") return new VehicleRegistrationStrategy();
    return new DefaultVehicleDocumentStrategy();
  }
}
