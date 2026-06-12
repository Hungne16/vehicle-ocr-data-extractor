import AppShell from "@/components/AppShell";
import SettingsForm from "@/components/SettingsForm";

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="page-header">
        <div>
          <h1>Cài đặt</h1>
          <p className="muted">
            Thêm hoặc xóa các trường muốn hệ thống tìm trong ảnh. API key và
            Google service account vẫn chỉ cấu hình trong file .env trên server.
          </p>
        </div>
      </div>
      <section className="panel">
        <SettingsForm />
      </section>
    </AppShell>
  );
}
