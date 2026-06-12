export default class DocumentExtractionStrategy {
  detect() {
    throw new Error("detect(text) must be implemented");
  }

  extractByRegex() {
    throw new Error("extractByRegex(text) must be implemented");
  }

  extract(text) {
    return this.extractByRegex(text);
  }

  validate(data) {
    const missingFields = this.getRequiredFields().filter((field) => !data[field]);
    return {
      valid: missingFields.length === 0,
      missingFields,
      errors: []
    };
  }

  getConfidence(data) {
    return Number(data.confidence || 0);
  }

  getRequiredFields() {
    return [];
  }

  getSheetName() {
    return process.env.GOOGLE_SHEET_TAB_NAME || "Vehicle Records";
  }

  getColumns() {
    return [
      "Thời gian upload",
      "Tên file",
      "Loại giấy tờ",
      "Biển số xe",
      "Chủ xe",
      "Hãng xe",
      "Dòng xe",
      "Màu sơn",
      "Năm sản xuất",
      "Số khung",
      "Số máy",
      "Ngày cấp",
      "Ngày hết hạn",
      "Số phiếu kiểm định",
      "Trung tâm kiểm định",
      "Ghi chú",
      "Trạng thái"
    ];
  }
}
