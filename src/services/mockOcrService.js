import BaseOCRService from "./baseOcrService";

export default class MockOCRService extends BaseOCRService {
  async readText(file) {
    const fileName = file?.name?.toLowerCase() || "";

    if (fileName.includes("inspection") || fileName.includes("kiem-dinh")) {
      return `PHIEU KIEM DINH XE
Bien dang ky: 51F-678.90
Ngay kiem dinh: 02/05/2026
Valid until: 02/11/2026
Trung tam kiem dinh: 5001S
So phieu kiem dinh: KD-2026-12345`;
    }

    if (fileName.includes("insurance") || fileName.includes("bao-hiem")) {
      return `GIAY CHUNG NHAN BAO HIEM XE
License plate: 29B-456.78
Chu xe: TRAN THI B
Cong ty bao hiem: Bao Viet
Ngay bat dau: 01/01/2026
Ngay het han: 01/01/2027`;
    }

    return `PHIEU THONG TIN XE MAU
Bien dang ky: 30A-456.78
Chu xe: NGUYEN VAN A
Nhan hieu: TOYOTA
So loai: VIOS
Mau son: Trang
Nam / Nuoc san xuat: 2022 / Viet Nam
So khung: RL4B12345XY678901
So dong co: 1NZ-FE-567890
Ngay cap: 15/08/2023`;
  }
}
