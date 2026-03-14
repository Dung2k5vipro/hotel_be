const db = require("../config/database");

const HoaDon = {
  getByDatPhongId: async (datPhongId) => {
    const [rows] = await db.query(
      "SELECT * FROM HoaDon WHERE DatPhong_ID = ?",
      [datPhongId],
    );
    return rows[0];
  },

  getById: async (id) => {
    const [rows] = await db.query("SELECT * FROM HoaDon WHERE HoaDon_ID = ?", [
      id,
    ]);
    return rows[0];
  },

  // Tạo mới hoặc Cập nhật hóa đơn tự động
  upsert: async (datPhongId, tongTienPhong, tongTienDichVu) => {
    const sql = `
      INSERT INTO HoaDon (DatPhong_ID, TongTienPhong, TongTienDichVu) 
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE 
      TongTienPhong = VALUES(TongTienPhong), 
      TongTienDichVu = VALUES(TongTienDichVu)
    `;
    const [result] = await db.query(sql, [
      datPhongId,
      tongTienPhong,
      tongTienDichVu,
    ]);
    return result;
  },

  // Cập nhật trạng thái thanh toán
  markAsPaid: async (id) => {
    const [result] = await db.query(
      "UPDATE HoaDon SET DaThanhToan = TRUE, NgayThanhToan = NOW() WHERE HoaDon_ID = ?",
      [id],
    );
    return result;
  },
};

module.exports = HoaDon;
