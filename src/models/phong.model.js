const db = require("../config/database");

const Phong = {
  getAll: async () => {
    // JOIN để lấy thêm tên và giá của loại phòng hiển thị cho đẹp
    const [rows] = await db.query(`
      SELECT p.SoPhong, p.TrangThai, lp.LoaiPhong_ID, lp.TenLoaiPhong, lp.GiaCoBan
      FROM Phong p
      JOIN LoaiPhong lp ON p.LoaiPhong_ID = lp.LoaiPhong_ID
    `);
    return rows;
  },

  getBySoPhong: async (soPhong) => {
    // Đổi tên hàm cho chuẩn xác
    const [rows] = await db.query("SELECT * FROM Phong WHERE SoPhong = ?", [
      soPhong,
    ]);
    return rows[0];
  },

  create: async (data) => {
    const { SoPhong, LoaiPhong_ID, TrangThai = "Trong" } = data; // Mặc định là 'Trong' nếu không truyền

    const [result] = await db.query(
      "INSERT INTO Phong (SoPhong, LoaiPhong_ID, TrangThai) VALUES (?, ?, ?)",
      [SoPhong, LoaiPhong_ID, TrangThai],
    );
    return result;
  },

  update: async (soPhong, data) => {
    // Lưu ý: Thông thường Khóa chính (Số Phòng) không được phép sửa, chỉ sửa Loại phòng và Trạng thái
    const { LoaiPhong_ID, TrangThai } = data;

    const [result] = await db.query(
      "UPDATE Phong SET LoaiPhong_ID=?, TrangThai=? WHERE SoPhong=?",
      [LoaiPhong_ID, TrangThai, soPhong],
    );
    return result;
  },

  delete: async (soPhong) => {
    const [result] = await db.query("DELETE FROM Phong WHERE SoPhong=?", [
      soPhong,
    ]);
    return result;
  },
};

module.exports = Phong;
