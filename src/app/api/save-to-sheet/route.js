import { NextResponse } from "next/server";
import { appendVehicleRecord } from "@/services/googleSheetsService";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();

    if (!body?.data) {
      return NextResponse.json({ message: "Thiếu dữ liệu cần lưu." }, { status: 400 });
    }

    const result = await appendVehicleRecord({
      fileName: body.fileName || "",
      data: body.data,
      extractionFields: body.extractionFields,
      sheetDestination: body.sheetDestination
    });

    return NextResponse.json({
      message: result.mock
        ? "Đã lưu thử trong chế độ mô phỏng. Chưa ghi vào Google Sheets vì thiếu cấu hình service account."
        : "Đã lưu dữ liệu vào Google Sheets thành công.",
      ...result
    });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Không thể lưu dữ liệu vào Google Sheets." },
      { status: 500 }
    );
  }
}
