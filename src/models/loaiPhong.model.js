const db = require("../config/database");

const LoaiPhong = {
  getAll: async () => {
    const [rows] = await db.query("SELECT * FROM LoaiPhong");
    return rows;
  },

  getById: async (id) => {
    const [rows] = await db.query(
      "SELECT * FROM LoaiPhong WHERE LoaiPhong_ID = ?",
      [id],
    );
    return rows[0];
  },

  create: async (data) => {
    // Bổ sung SoNguoiToiDa (mặc định là 2 nếu không truyền)
    const { TenLoaiPhong, GiaCoBan, SoNguoiToiDa = 2 } = data;
    const [result] = await db.query(
      "INSERT INTO LoaiPhong (TenLoaiPhong, GiaCoBan, SoNguoiToiDa) VALUES (?, ?, ?)",
      [TenLoaiPhong, GiaCoBan, SoNguoiToiDa],
    );
    return result;
  },

  update: async (id, data) => {
    const { TenLoaiPhong, GiaCoBan, SoNguoiToiDa } = data;
    const [result] = await db.query(
      "UPDATE LoaiPhong SET TenLoaiPhong=?, GiaCoBan=?, SoNguoiToiDa=? WHERE LoaiPhong_ID=?",
      [TenLoaiPhong, GiaCoBan, SoNguoiToiDa, id],
    );
    return result;
  },

  delete: async (id) => {
    const [result] = await db.query(
      "DELETE FROM LoaiPhong WHERE LoaiPhong_ID=?",
      [id],
    );

    return result;
  },
};

module.exports = LoaiPhong;
