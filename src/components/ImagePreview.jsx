export default function ImagePreview({ imageUrl, fileName }) {
  if (!imageUrl) {
    return (
      <div className="image-preview" style={{ display: "grid", placeItems: "center" }}>
        <span className="muted">Chưa có ảnh được chọn</span>
      </div>
    );
  }

  return (
    <div className="image-preview">
      <img src={imageUrl} alt={fileName || "Anh giay to xe"} />
    </div>
  );
}
