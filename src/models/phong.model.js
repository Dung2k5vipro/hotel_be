const db = require("../config/database");

const resolveExecutor = (executor = null) => executor || db;

const Phong = {
  getAll: async (executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [rows] = await queryExecutor.query(`
      SELECT p.SoPhong, p.TrangThai, lp.LoaiPhong_ID, lp.TenLoaiPhong, lp.GiaCoBan
      FROM Phong p
      JOIN LoaiPhong lp ON p.LoaiPhong_ID = lp.LoaiPhong_ID
    `);
    return rows;
  },

  getBySoPhong: async (soPhong, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [rows] = await queryExecutor.query(
      "SELECT * FROM Phong WHERE SoPhong = ?",
      [soPhong],
    );
    return rows[0];
  },

  getBySoPhongForUpdate: async (soPhong, executor) => {
    const queryExecutor = resolveExecutor(executor);
    const [rows] = await queryExecutor.query(
      "SELECT * FROM Phong WHERE SoPhong = ? FOR UPDATE",
      [soPhong],
    );
    return rows[0] || null;
  },

  create: async (data, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const { SoPhong, LoaiPhong_ID, TrangThai = "Trong" } = data;

    const [result] = await queryExecutor.query(
      "INSERT INTO Phong (SoPhong, LoaiPhong_ID, TrangThai) VALUES (?, ?, ?)",
      [SoPhong, LoaiPhong_ID, TrangThai],
    );
    return result;
  },

  update: async (soPhong, data, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const { LoaiPhong_ID, TrangThai } = data;

    const [result] = await queryExecutor.query(
      "UPDATE Phong SET LoaiPhong_ID = COALESCE(?, LoaiPhong_ID), TrangThai = COALESCE(?, TrangThai) WHERE SoPhong = ?",
      [LoaiPhong_ID ?? null, TrangThai ?? null, soPhong],
    );
    return result;
  },

  updateStatus: async (soPhong, trangThai, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [result] = await queryExecutor.query(
      "UPDATE Phong SET TrangThai = ? WHERE SoPhong = ?",
      [trangThai, soPhong],
    );
    return result;
  },

  delete: async (soPhong, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [result] = await queryExecutor.query(
      "DELETE FROM Phong WHERE SoPhong = ?",
      [soPhong],
    );
    return result;
  },
};

module.exports = Phong;
