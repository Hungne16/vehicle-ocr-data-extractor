export async function resizeImageFile(file, maxSide = 1600, quality = 0.86) {
  if (!file || !file.type?.startsWith("image/")) return file;

  const image = await loadImage(file);
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  if (scale >= 1) return file;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);

  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, file.type === "image/png" ? "image/png" : "image/jpeg", quality);
  });

  if (!blob) return file;

  return new File([blob], file.name, {
    type: blob.type || file.type,
    lastModified: file.lastModified
  });
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Không thể đọc ảnh để tối ưu kích thước."));
    };
    image.src = url;
  });
}
