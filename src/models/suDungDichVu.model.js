const db = require("../config/database");

const SuDungDichVu = {
  // Lấy danh sách tất cả dịch vụ đã được sử dụng (có kèm tên dịch vụ và số phòng)
  getAll: async () => {
    const [rows] = await db.query(`
      SELECT sd.*, dv.TenDichVu, dp.SoPhong, (sd.SoLuong * sd.GiaTaiThoiDiem) AS ThanhTien
      FROM SuDungDichVu sd
      JOIN DanhMucDichVu dv ON sd.DichVu_ID = dv.DichVu_ID
      JOIN DatPhong dp ON sd.DatPhong_ID = dp.DatPhong_ID
      ORDER BY sd.NgaySuDung DESC
    `);
    return rows;
  },

  // LẤY DANH SÁCH DỊCH VỤ CỦA 1 PHÒNG CỤ THỂ (Rất quan trọng để lát nữa tính Hóa Đơn)
  getByDatPhongId: async (datPhong_ID) => {
    const [rows] = await db.query(
      `
      SELECT sd.*, dv.TenDichVu, (sd.SoLuong * sd.GiaTaiThoiDiem) AS ThanhTien
      FROM SuDungDichVu sd
      JOIN DanhMucDichVu dv ON sd.DichVu_ID = dv.DichVu_ID
      WHERE sd.DatPhong_ID = ?
    `,
      [datPhong_ID],
    );
    return rows;
  },

  create: async (data) => {
    const { DatPhong_ID, DichVu_ID, SoLuong, GiaTaiThoiDiem } = data;
    const [result] = await db.query(
      "INSERT INTO SuDungDichVu (DatPhong_ID, DichVu_ID, SoLuong, GiaTaiThoiDiem) VALUES (?, ?, ?, ?)",
      [DatPhong_ID, DichVu_ID, SoLuong, GiaTaiThoiDiem],
    );
    return result;
  },

  delete: async (id) => {
    const [result] = await db.query(
      "DELETE FROM SuDungDichVu WHERE SuDung_ID=?",
      [id],
    );
    return result;
  },
};

module.exports = SuDungDichVu;
