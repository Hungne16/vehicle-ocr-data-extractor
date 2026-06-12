# Vehicle OCR Data Extractor

MVP đọc ảnh giấy tờ xe, trích xuất dữ liệu bằng OCR + regex/strategy, cho người dùng kiểm tra lại rồi lưu vào Google Sheets.

## Luồng xử lý mới

```text
Upload ảnh
-> OCR đọc text
-> DocumentStrategyFactory chọn loại giấy tờ
-> Regex/parser trích xuất dữ liệu
-> Validate + tính độ tin cậy
-> Chỉ gọi GPT text-only nếu thiếu dữ liệu hoặc độ tin cậy thấp
-> Người dùng kiểm tra
-> Backend lưu Google Sheets
```

App không gửi ảnh trực tiếp lên GPT. GPT, nếu bật, chỉ nhận text OCR.

## Chạy local

```bash
npm install
npm run dev
```

Mở `http://localhost:3000`.

Đăng nhập demo: `admin@gmail.com` / `123456`.

## Cấu hình `.env`

Tạo `.env` từ `.env.example`:

```env
GOOGLE_SHEET_ID=
GOOGLE_CLIENT_EMAIL=
GOOGLE_PRIVATE_KEY=
GOOGLE_SHEET_TAB_NAME=Vehicle Records

OCR_ENGINE=tesseract
USE_MOCK_OCR=false

OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
DISABLE_GPT_FALLBACK=true

NEXT_PUBLIC_APP_NAME=Vehicle OCR Data Extractor
```

## Bật/tắt mock mode

Chạy dữ liệu mẫu, không đọc ảnh thật:

```env
USE_MOCK_OCR=true
OCR_ENGINE=mock
```

Chạy OCR miễn phí bằng Tesseract:

```env
USE_MOCK_OCR=false
OCR_ENGINE=tesseract
```

Chạy OCR bằng PaddleOCR:

```bash
npm run ocr:paddle:install
```

Sau đó đặt trong `.env`:

```env
OCR_ENGINE=paddle
PADDLEOCR_PYTHON=python
PADDLEOCR_LANG=en
```

Nếu muốn dùng Python virtual environment, đổi `PADDLEOCR_PYTHON` sang đường dẫn python trong venv.

Chạy OCR bằng OCR.space free API:

```env
OCR_ENGINE=ocrspace
OCR_SPACE_API_KEY=helloworld
OCR_SPACE_LANGUAGE=eng
OCR_SPACE_ENGINE=2
```

`helloworld` là key demo. Để dùng ổn định, đăng ký free key tại `https://ocr.space/ocrapi/freekey`.

Chạy hoàn toàn không tốn GPT:

```env
DISABLE_GPT_FALLBACK=true
```

Cho phép GPT bổ sung từ text OCR khi regex thiếu dữ liệu:

```env
DISABLE_GPT_FALLBACK=false
OPENAI_API_KEY=sk-...
```

## OCR engine

OCR được tách trong `src/services`:

- `OCRService.js`: interface/base class.
- `tesseractOcrService.js`: OCR miễn phí cho demo.
- `paddleOcrService.js`: placeholder cho bản tối ưu sau.
- `paddleOcrService.js`: gọi `tools/paddle_ocr.py` để chạy PaddleOCR.
- `ocrSpaceService.js`: gọi OCR.space API, phù hợp khi muốn nhanh hơn OCR local và chấp nhận gửi ảnh ra dịch vụ ngoài.
- `mockOcrService.js`: dữ liệu mẫu để test.
- `ocrService.js`: chọn engine + cache OCR theo hash file.

Muốn thay engine, tạo class mới implement `readText(file)` rồi sửa `createOCRService()`.

## Strategy Pattern

Các strategy nằm trong `src/strategies`:

- `DocumentExtractionStrategy.js`
- `VehicleRegistrationStrategy.js`
- `VehicleInspectionStrategy.js`
- `VehicleInsuranceStrategy.js`
- `DefaultVehicleDocumentStrategy.js`
- `DocumentStrategyFactory.js`

Mỗi strategy có:

- `detect(text)`
- `extractByRegex(text)`
- `validate(data)`
- `getConfidence(data)`
- `getSheetName()`
- `getColumns()`

## Thêm loại giấy tờ mới

1. Tạo file strategy mới trong `src/strategies`.
2. Kế thừa `DocumentExtractionStrategy`.
3. Viết `detect`, `extractByRegex`, `validate`, `getRequiredFields`.
4. Thêm strategy vào danh sách trong `DocumentStrategyFactory.js`.

## Google Sheets

Frontend không ghi trực tiếp vào Google Sheets. Frontend gửi dữ liệu đã kiểm tra về `/api/save-to-sheet`, backend mới ghi qua `googleSheetsService.js`.

Cách lấy Google Sheet ID:

```text
https://docs.google.com/spreadsheets/d/<GOOGLE_SHEET_ID>/edit
```

Chia sẻ sheet cho service account:

1. Bật Google Sheets API trong Google Cloud.
2. Tạo service account và JSON key.
3. Copy `client_email` vào `GOOGLE_CLIENT_EMAIL`.
4. Copy `private_key` vào `GOOGLE_PRIVATE_KEY`.
5. Share Google Sheet cho email service account quyền Editor.

Nếu chưa cấu hình Google Sheets, app tự chạy mock save.

## UI cho người dùng cuối

Flow chính:

1. Tải ảnh lên.
2. Đọc thông tin.
3. Kiểm tra dữ liệu.
4. Lưu vào Google Sheets.

Màn kiểm tra dữ liệu hiển thị ảnh gốc bên trái, form chỉnh sửa bên phải, trạng thái độ tin cậy và các ô còn thiếu được tô màu.
