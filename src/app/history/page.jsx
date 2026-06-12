"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import HistoryTable from "@/components/HistoryTable";

export default function HistoryPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(JSON.parse(localStorage.getItem("vehicle_ocr_history") || "[]"));
  }, []);

  return (
    <AppShell>
      <div className="page-header">
        <div>
          <h1>Lịch sử xử lý</h1>
          <p className="muted">Danh sách các lần upload gần đây trên trình duyệt này.</p>
        </div>
      </div>
      <section className="panel">
        <HistoryTable items={items} />
      </section>
    </AppShell>
  );
}
