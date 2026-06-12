import "./globals.css";

export const metadata = {
  title: "Vehicle OCR Data Extractor",
  description: "Trich xuat thong tin xe tu anh va luu vao Google Sheets"
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
