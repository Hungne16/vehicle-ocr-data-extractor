"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileClock, Home, LogOut, Settings, Upload } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Trang chính", icon: Home },
  { href: "/upload", label: "Tải ảnh", icon: Upload },
  { href: "/history", label: "Lịch sử", icon: FileClock },
  { href: "/settings", label: "Cài đặt", icon: Settings }
];

export default function Sidebar() {
  const router = useRouter();

  function logout() {
    localStorage.removeItem("vehicle_ocr_session");
    router.push("/login");
  }

  return (
    <aside className="sidebar">
      <div className="brand">Vehicle OCR Data Extractor</div>
      <nav className="nav" aria-label="Dieu huong chinh">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <Icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button type="button" onClick={logout}>
          <LogOut size={18} aria-hidden="true" />
          <span>Đăng xuất</span>
        </button>
      </nav>
    </aside>
  );
}
