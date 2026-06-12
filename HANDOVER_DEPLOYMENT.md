# Hướng Dẫn Bàn Giao Và Publish Web

Tài liệu này dành cho người không rành kỹ thuật để vận hành app Vehicle OCR Data Extractor sau khi đã publish lên web.

## Cách Publish Đơn Giản Nhất

Khuyến nghị dùng Vercel vì app đang là Next.js.

### 1. Chuẩn bị tài khoản

Cần có:

- Tài khoản GitHub.
- Tài khoản Vercel.
- Google Sheet dùng để lưu dữ liệu.
- Google service account đã được share quyền Editor vào Google Sheet.
- OCR.space API key free nếu muốn ổn định hơn key demo `helloworld`.

### 2. Đưa code lên GitHub

Tạo repository mới trên GitHub, ví dụ:

```text
vehicle-ocr-data-extractor
```

Sau đó push toàn bộ project lên repo đó.

Không đưa file `.env` lên GitHub.

### 3. Import project trên Vercel

Vào:

```text
https://vercel.com
```

Chọn:

```text
Add New -> Project -> Import Git Repository
```

Chọn repo `vehicle-ocr-data-extractor`.

Framework Vercel sẽ tự nhận là Next.js.

### 4. Cấu hình Environment Variables trên Vercel

Trong project Vercel, vào:

```text
Settings -> Environment Variables
```

Thêm các biến sau:

```env
GOOGLE_SHEET_ID=ID_GOOGLE_SHEET_MAC_DINH
GOOGLE_CLIENT_EMAIL=email_service_account
GOOGLE_PRIVATE_KEY=private_key_service_account
GOOGLE_SHEET_TAB_NAME=Vehicle Records

OCR_ENGINE=ocrspace
USE_MOCK_OCR=false
OCR_SPACE_API_KEY=key_ocrspace
NEXT_PUBLIC_OCR_SPACE_API_KEY=key_ocrspace
OCR_SPACE_LANGUAGE=eng
OCR_SPACE_ENGINE=2

DISABLE_GPT_FALLBACK=true
NEXT_PUBLIC_APP_NAME=Vehicle OCR Data Extractor
```

`GOOGLE_PRIVATE_KEY` phải giữ nguyên dạng có `\n`, ví dụ:

```env
-----BEGIN PRIVATE KEY-----\nABC...\nXYZ\n-----END PRIVATE KEY-----\n
```

Không dùng PaddleOCR trên Vercel trong bản này. PaddleOCR phù hợp chạy local/server riêng hơn.

### 5. Deploy

Bấm:

```text
Deploy
```

Sau khi deploy xong, Vercel sẽ cấp link dạng:

```text
https://ten-project.vercel.app
```

Gửi link này cho người dùng.

## Cách Người Dùng Thao Tác

Người dùng chỉ cần:

1. Mở link web.
2. Đăng nhập bằng tài khoản demo.
3. Vào Cài đặt.
4. Thêm nơi lưu dữ liệu:
   - Đặt tên dễ nhớ.
   - Dán link Google Sheet.
   - Nhập tên tab.
5. Vào Tải ảnh.
6. Upload ảnh.
7. Bấm Đọc thông tin.
8. Kiểm tra và sửa dữ liệu nếu cần.
9. Chọn nơi lưu dữ liệu.
10. Bấm Lưu vào Google Sheets.

## Khi Thêm Google Sheet Mới

Với mỗi Google Sheet mới, cần làm 2 việc:

1. Trong app, vào Cài đặt và thêm link Google Sheet.
2. Trong Google Sheet, bấm Share và cấp quyền Editor cho email service account:

```text
GOOGLE_CLIENT_EMAIL
```

Nếu không share quyền Editor, app sẽ không ghi được.

## Lưu Ý Bảo Mật

Bản hiện tại phù hợp MVP nội bộ. Login đang là login demo phía frontend, không phải hệ thống tài khoản thật.

Nếu public cho nhiều người dùng ngoài nhóm tin cậy, nên nâng cấp thêm:

- Đăng nhập thật bằng Google.
- Phân quyền người dùng.
- Lưu cấu hình sheet trên database thay vì localStorage.
- Giới hạn API save để tránh người ngoài spam Google Sheet.

## Khuyến Nghị Cho Bản Bàn Giao

Để người không rành CNTT dùng ổn:

- Chỉ dùng `OCR_ENGINE=ocrspace`.
- Không dùng PaddleOCR trên Vercel.
- Tạo sẵn 1 Google Sheet mẫu.
- Share sẵn service account vào Sheet.
- Trong app, thêm sẵn nơi lưu dữ liệu ở Cài đặt.
- Gửi người dùng 1 link web và 1 tài khoản đăng nhập demo.
