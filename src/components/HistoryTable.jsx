import { formatDateTime } from "@/utils/dateFormatter";

export default function HistoryTable({ items }) {
  if (!items.length) {
    return <p className="muted">Chưa có lần xử lý nào.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Thời gian</th>
            <th>Tên file</th>
            <th>Biển số</th>
            <th>Chủ xe</th>
            <th>Trạng thái</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{formatDateTime(item.uploadedAt)}</td>
              <td>{item.fileName}</td>
              <td>{item.plateNumber}</td>
              <td>{item.ownerName}</td>
              <td>{item.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
