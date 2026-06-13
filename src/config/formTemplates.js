export const VEHICLE_SAMPLE_TEMPLATE = {
  id: "vehicle_sample_form",
  name: "Phiếu thông tin xe mẫu",
  imageBox: {
    left: 0,
    top: 0,
    width: 1,
    height: 1
  },
  fields: [
    { key: "plateNumber", label: "Biển số xe", box: [0.5, 0.238, 0.34, 0.04] },
    { key: "ownerName", label: "Chủ xe", box: [0.5, 0.322, 0.38, 0.04] },
    { key: "brand", label: "Hãng xe", box: [0.5, 0.407, 0.32, 0.04] },
    { key: "model", label: "Dòng xe / Số loại", box: [0.5, 0.491, 0.38, 0.04] },
    { key: "color", label: "Màu sơn", box: [0.5, 0.575, 0.38, 0.04] },
    { key: "manufactureYear", label: "Năm sản xuất", box: [0.5, 0.66, 0.26, 0.04] },
    { key: "chassisNumber", label: "Số khung", box: [0.5, 0.744, 0.42, 0.04] },
    { key: "engineNumber", label: "Số máy", box: [0.5, 0.829, 0.38, 0.04] },
    { key: "issuedDate", label: "Ngày đăng ký", box: [0.5, 0.914, 0.3, 0.04] },
    { key: "note", label: "Ghi chú", box: [0.5, 0.961, 0.45, 0.036] }
  ]
};

export const FORM_TEMPLATES = [VEHICLE_SAMPLE_TEMPLATE];
