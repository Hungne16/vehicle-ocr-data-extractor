"use client";

import { useState } from "react";
import { LogIn } from "lucide-react";

const DEMO_EMAIL = "admin@gmail.com";
const DEMO_PASSWORD = "123456";

export default function LoginPage() {
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPassword = password.trim();

    if (normalizedEmail !== DEMO_EMAIL || normalizedPassword !== DEMO_PASSWORD) {
      setError("Email hoặc mật khẩu chưa đúng.");
      return;
    }

    try {
      localStorage.setItem("vehicle_ocr_session", JSON.stringify({ email: normalizedEmail }));
    } catch {
      // Vẫn cho vào dashboard nếu trình duyệt chặn localStorage.
    }

    window.location.assign("/dashboard");
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <h1>Đăng nhập</h1>
        <p className="muted">
          Vào hệ thống trích xuất thông tin xe từ ảnh giấy tờ.
        </p>
        <form className="form-grid" onSubmit={submit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="password">Mật khẩu</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <button className="btn btn-primary" type="submit">
            <LogIn size={18} aria-hidden="true" />
            Đăng nhập
          </button>
          {error ? <div className="notice error">{error}</div> : null}
        </form>
      </section>
    </main>
  );
}
