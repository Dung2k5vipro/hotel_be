const db = require("../config/database");

const resolveExecutor = (executor = null) => executor || db;

const LoaiPhong = {
  getAll: async (executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [rows] = await queryExecutor.query("SELECT * FROM LoaiPhong");
    return rows;
  },

  getById: async (id, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [rows] = await queryExecutor.query(
      "SELECT * FROM LoaiPhong WHERE LoaiPhong_ID = ?",
      [id],
    );
    return rows[0];
  },

  create: async (data, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const {
      TenLoaiPhong,
      GiaCoBan,
      SoNguoiToiDa = 2,
      MoTa = null,
      HinhAnh = null,
    } = data;

    const [result] = await queryExecutor.query(
      "INSERT INTO LoaiPhong (TenLoaiPhong, GiaCoBan, SoNguoiToiDa, MoTa, HinhAnh) VALUES (?, ?, ?, ?, ?)",
      [TenLoaiPhong, GiaCoBan, SoNguoiToiDa, MoTa, HinhAnh],
    );
    return result;
  },

  update: async (id, data, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const {
      TenLoaiPhong,
      GiaCoBan,
      SoNguoiToiDa,
      MoTa = null,
      HinhAnh = null,
    } = data;

    const [result] = await queryExecutor.query(
      "UPDATE LoaiPhong SET TenLoaiPhong = ?, GiaCoBan = ?, SoNguoiToiDa = ?, MoTa = ?, HinhAnh = ? WHERE LoaiPhong_ID = ?",
      [TenLoaiPhong, GiaCoBan, SoNguoiToiDa, MoTa, HinhAnh, id],
    );
    return result;
  },

  getGalleryByLoaiPhongId: async (loaiPhongId, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [rows] = await queryExecutor.query(
      `SELECT HinhAnh_ID, LoaiPhong_ID, ImageUrl, ThuTu, LaAnhChinh, NgayTao
       FROM LoaiPhongHinhAnh
       WHERE LoaiPhong_ID = ?
       ORDER BY ThuTu ASC, HinhAnh_ID ASC`,
      [loaiPhongId],
    );
    return rows;
  },

  getGalleryByLoaiPhongIds: async (loaiPhongIds, executor = null) => {
    if (!Array.isArray(loaiPhongIds) || loaiPhongIds.length === 0) {
      return [];
    }

    const queryExecutor = resolveExecutor(executor);
    const [rows] = await queryExecutor.query(
      `SELECT HinhAnh_ID, LoaiPhong_ID, ImageUrl, ThuTu, LaAnhChinh, NgayTao
       FROM LoaiPhongHinhAnh
       WHERE LoaiPhong_ID IN (?)
       ORDER BY LoaiPhong_ID ASC, ThuTu ASC, HinhAnh_ID ASC`,
      [loaiPhongIds],
    );
    return rows;
  },

  insertGalleryImages: async (loaiPhongId, galleryImages, executor = null) => {
    if (!Array.isArray(galleryImages) || galleryImages.length === 0) {
      return { affectedRows: 0 };
    }

    const queryExecutor = resolveExecutor(executor);
    const values = galleryImages.map((imageUrl, index) => [
      loaiPhongId,
      imageUrl,
      index,
      false,
    ]);

    const [result] = await queryExecutor.query(
      "INSERT INTO LoaiPhongHinhAnh (LoaiPhong_ID, ImageUrl, ThuTu, LaAnhChinh) VALUES ?",
      [values],
    );
    return result;
  },

  deleteGalleryByLoaiPhongId: async (loaiPhongId, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [result] = await queryExecutor.query(
      "DELETE FROM LoaiPhongHinhAnh WHERE LoaiPhong_ID = ?",
      [loaiPhongId],
    );
    return result;
  },

  delete: async (id, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [result] = await queryExecutor.query(
      "DELETE FROM LoaiPhong WHERE LoaiPhong_ID = ?",
      [id],
    );

    return result;
  },
};

module.exports = LoaiPhong;
