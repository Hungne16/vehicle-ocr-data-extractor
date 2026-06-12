import Link from "next/link";
import { CheckCircle2, Upload } from "lucide-react";
import AppShell from "@/components/AppShell";

const instructions = [
  "Ảnh rõ chữ",
  "Không bị mất góc giấy",
  "Không quá tối",
  "Nên chụp thẳng giấy tờ"
];

export default function DashboardPage() {
  return (
    <AppShell>
      <div className="page-header">
        <div>
          <h1>Hệ thống trích xuất thông tin xe từ ảnh</h1>
          <p className="muted">
            Tải ảnh giấy tờ xe lên, hệ thống sẽ tự động đọc và điền dữ liệu vào
            Google Sheets.
          </p>
        </div>
        <Link className="btn btn-primary" href="/upload">
          <Upload size={18} aria-hidden="true" />
          Tải ảnh lên
        </Link>
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <h2>Quy trình xử lý</h2>
          <p className="muted">
            Đăng nhập, tải ảnh giấy tờ xe, kiểm tra thông tin đã đọc được rồi
            lưu vào Google Sheets khi dữ liệu đã đúng.
          </p>
        </section>
        <section className="panel">
          <h2>Ảnh hợp lệ</h2>
          <ul className="instruction-list">
            {instructions.map((item) => (
              <li key={item}>
                <CheckCircle2 size={18} color="#157f4f" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AppShell>
  );
}
