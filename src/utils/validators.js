export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png"];

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, message: "Vui lòng chọn ảnh cần đọc thông tin." };
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false, message: "Chỉ hỗ trợ ảnh JPG, JPEG hoặc PNG." };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, message: "Ảnh vượt quá 5MB. Vui lòng chọn ảnh nhỏ hơn." };
  }

  return { valid: true };
}
