export const VEHICLE_SAMPLE_TEMPLATE = {
  id: "vehicle_sample_form",
  name: "Phiếu thông tin xe mẫu",
  imageBox: {
    left: 0.315,
    top: 0.0,
    width: 0.415,
    height: 1.0
  },
  fields: [
    { key: "plateNumber", label: "Biển số xe", box: [0.42, 0.185, 0.32, 0.045] },
    { key: "ownerName", label: "Chủ xe", box: [0.42, 0.273, 0.32, 0.045] },
    { key: "brand", label: "Hãng xe", box: [0.42, 0.361, 0.32, 0.045] },
    { key: "model", label: "Dòng xe / Số loại", box: [0.42, 0.447, 0.36, 0.045] },
    { key: "color", label: "Màu sơn", box: [0.42, 0.536, 0.36, 0.045] },
    { key: "manufactureYear", label: "Năm sản xuất", box: [0.42, 0.623, 0.28, 0.045] },
    { key: "chassisNumber", label: "Số khung", box: [0.42, 0.71, 0.38, 0.045] },
    { key: "engineNumber", label: "Số máy", box: [0.42, 0.797, 0.36, 0.045] },
    { key: "issuedDate", label: "Ngày đăng ký", box: [0.42, 0.884, 0.3, 0.045] },
    { key: "note", label: "Ghi chú", box: [0.42, 0.94, 0.42, 0.045] }
  ]
};

export const FORM_TEMPLATES = [VEHICLE_SAMPLE_TEMPLATE];
