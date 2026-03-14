const db = require("../config/database");

const DichVu = {
  getAll: async () => {
    const [rows] = await db.query(
      "SELECT * FROM DanhMucDichVu ORDER BY TenDichVu ASC",
    );
    return rows;
  },

  getById: async (id) => {
    const [rows] = await db.query(
      "SELECT * FROM DanhMucDichVu WHERE DichVu_ID = ?",
      [id],
    );
    return rows[0];
  },

  create: async (data) => {
    const { TenDichVu, GiaHienTai } = data;
    const [result] = await db.query(
      "INSERT INTO DanhMucDichVu (TenDichVu, GiaHienTai) VALUES (?, ?)",
      [TenDichVu, GiaHienTai],
    );
    return result;
  },

  update: async (id, data) => {
    const { TenDichVu, GiaHienTai } = data;
    const [result] = await db.query(
      "UPDATE DanhMucDichVu SET TenDichVu=?, GiaHienTai=? WHERE DichVu_ID=?",
      [TenDichVu, GiaHienTai, id],
    );
    return result;
  },

  delete: async (id) => {
    const [result] = await db.query(
      "DELETE FROM DanhMucDichVu WHERE DichVu_ID=?",
      [id],
    );
    return result;
  },
};

module.exports = DichVu;
