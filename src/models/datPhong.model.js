const db = require("../config/database");

const resolveExecutor = (executor = null) => executor || db;

const DatPhong = {
  getAll: async (executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [rows] = await queryExecutor.query(`
      SELECT
        dp.DatPhong_ID,
        dp.KhachHang_ID,
        dp.SoPhong,
        DATE_FORMAT(dp.NgayNhanPhong, '%Y-%m-%d %H:%i:%s') AS NgayNhanPhong,
        DATE_FORMAT(dp.NgayTraPhong, '%Y-%m-%d %H:%i:%s') AS NgayTraPhong,
        dp.GiaThucTeMoiDem,
        dp.TrangThai,
        dp.SoNguoi,
        dp.GhiChu,
        dp.NguonDat,
        kh.HoTen,
        kh.CCCD,
        p.LoaiPhong_ID
      FROM DatPhong dp
      JOIN KhachHang kh ON dp.KhachHang_ID = kh.KhachHang_ID
      JOIN Phong p ON dp.SoPhong = p.SoPhong
      ORDER BY dp.NgayNhanPhong DESC
    `);
    return rows;
  },

  getById: async (id, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [rows] = await queryExecutor.query(
      `
      SELECT
        dp.DatPhong_ID,
        dp.KhachHang_ID,
        dp.SoPhong,
        DATE_FORMAT(dp.NgayNhanPhong, '%Y-%m-%d %H:%i:%s') AS NgayNhanPhong,
        DATE_FORMAT(dp.NgayTraPhong, '%Y-%m-%d %H:%i:%s') AS NgayTraPhong,
        dp.GiaThucTeMoiDem,
        dp.TrangThai,
        dp.SoNguoi,
        dp.GhiChu,
        dp.NguonDat,
        kh.HoTen,
        kh.ThongTinLienHe,
        p.LoaiPhong_ID
      FROM DatPhong dp
      JOIN KhachHang kh ON dp.KhachHang_ID = kh.KhachHang_ID
      JOIN Phong p ON dp.SoPhong = p.SoPhong
      WHERE dp.DatPhong_ID = ?
    `,
      [id],
    );
    return rows[0];
  },

  checkAvailability: async (
    ngayNhan,
    ngayTra,
    loaiPhong_ID,
    ignoreDatPhongId = null,
    executor = null,
  ) => {
    const queryExecutor = resolveExecutor(executor);
    let sqlQuery = `
      SELECT p.SoPhong, p.LoaiPhong_ID, lp.TenLoaiPhong, lp.GiaCoBan
      FROM Phong p
      JOIN LoaiPhong lp ON p.LoaiPhong_ID = lp.LoaiPhong_ID
      WHERE p.TrangThai = 'Trong'
        AND p.LoaiPhong_ID = ?
        AND NOT EXISTS (
          SELECT 1
          FROM DatPhong dp
          WHERE dp.SoPhong = p.SoPhong
            AND dp.TrangThai IN ('DaDat', 'DaNhanPhong')
            AND NOT (? <= dp.NgayNhanPhong OR ? >= dp.NgayTraPhong)
    `;

    const queryParams = [loaiPhong_ID, ngayTra, ngayNhan];

    if (ignoreDatPhongId !== null && ignoreDatPhongId !== undefined) {
      sqlQuery += " AND dp.DatPhong_ID <> ?";
      queryParams.push(ignoreDatPhongId);
    }

    sqlQuery += `
        )
      ORDER BY p.SoPhong ASC
    `;

    const [rows] = await queryExecutor.query(sqlQuery, queryParams);
    return rows;
  },

  findFirstAvailableRoomForUpdate: async (
    ngayNhan,
    ngayTra,
    loaiPhong_ID,
    executor,
  ) => {
    const queryExecutor = resolveExecutor(executor);
    const [rows] = await queryExecutor.query(
      `
      SELECT p.SoPhong, p.LoaiPhong_ID, lp.TenLoaiPhong, lp.GiaCoBan
      FROM Phong p
      JOIN LoaiPhong lp ON p.LoaiPhong_ID = lp.LoaiPhong_ID
      WHERE p.TrangThai = 'Trong'
        AND p.LoaiPhong_ID = ?
        AND NOT EXISTS (
          SELECT 1
          FROM DatPhong dp
          WHERE dp.SoPhong = p.SoPhong
            AND dp.TrangThai IN ('DaDat', 'DaNhanPhong')
            AND NOT (? <= dp.NgayNhanPhong OR ? >= dp.NgayTraPhong)
        )
      ORDER BY p.SoPhong ASC
      LIMIT 1
      FOR UPDATE
    `,
      [loaiPhong_ID, ngayTra, ngayNhan],
    );
    return rows[0] || null;
  },

  hasOverlappingBooking: async (
    soPhong,
    ngayNhan,
    ngayTra,
    ignoreDatPhongId = null,
    executor = null,
    lockRows = false,
  ) => {
    const queryExecutor = resolveExecutor(executor);
    let sqlQuery = `
      SELECT dp.DatPhong_ID
      FROM DatPhong dp
      WHERE dp.SoPhong = ?
        AND dp.TrangThai IN ('DaDat', 'DaNhanPhong')
        AND NOT (? <= dp.NgayNhanPhong OR ? >= dp.NgayTraPhong)
    `;
    const queryParams = [soPhong, ngayTra, ngayNhan];

    if (ignoreDatPhongId !== null && ignoreDatPhongId !== undefined) {
      sqlQuery += " AND dp.DatPhong_ID <> ?";
      queryParams.push(ignoreDatPhongId);
    }

    sqlQuery += " LIMIT 1";
    if (lockRows) {
      sqlQuery += " FOR UPDATE";
    }

    const [rows] = await queryExecutor.query(sqlQuery, queryParams);
    return rows.length > 0;
  },

  create: async (data, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const {
      KhachHang_ID,
      SoPhong,
      NgayNhanPhong,
      NgayTraPhong,
      GiaThucTeMoiDem,
      TrangThai = "DaDat",
      SoNguoi = null,
      GhiChu = null,
      NguonDat = "NoiBo",
    } = data;
    const [result] = await queryExecutor.query(
      `INSERT INTO DatPhong (KhachHang_ID, SoPhong, NgayNhanPhong, NgayTraPhong, GiaThucTeMoiDem, TrangThai, SoNguoi, GhiChu, NguonDat)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        KhachHang_ID,
        SoPhong,
        NgayNhanPhong,
        NgayTraPhong,
        GiaThucTeMoiDem,
        TrangThai,
        SoNguoi,
        GhiChu,
        NguonDat,
      ],
    );
    return result;
  },

  createPublic: async (data, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const {
      KhachHang_ID,
      SoPhong,
      NgayNhanPhong,
      NgayTraPhong,
      GiaThucTeMoiDem,
      TrangThai = "DaDat",
      SoNguoi = null,
      GhiChu = null,
      NguonDat = "PublicWeb",
    } = data;
    const [result] = await queryExecutor.query(
      `INSERT INTO DatPhong
      (KhachHang_ID, SoPhong, NgayNhanPhong, NgayTraPhong, GiaThucTeMoiDem, TrangThai, SoNguoi, GhiChu, NguonDat)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        KhachHang_ID,
        SoPhong,
        NgayNhanPhong,
        NgayTraPhong,
        GiaThucTeMoiDem,
        TrangThai,
        SoNguoi,
        GhiChu,
        NguonDat,
      ],
    );
    return result;
  },

  update: async (id, data, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const {
      KhachHang_ID,
      SoPhong,
      NgayNhanPhong,
      NgayTraPhong,
      GiaThucTeMoiDem,
      TrangThai,
      SoNguoi,
      GhiChu,
      NguonDat,
    } = data;

    const [result] = await queryExecutor.query(
      `UPDATE DatPhong
       SET KhachHang_ID = ?, SoPhong = ?, NgayNhanPhong = ?, NgayTraPhong = ?, GiaThucTeMoiDem = ?, TrangThai = ?, SoNguoi = ?, GhiChu = ?, NguonDat = ?
       WHERE DatPhong_ID = ?`,
      [
        KhachHang_ID,
        SoPhong,
        NgayNhanPhong,
        NgayTraPhong,
        GiaThucTeMoiDem,
        TrangThai,
        SoNguoi,
        GhiChu,
        NguonDat,
        id,
      ],
    );
    return result;
  },

  updateStatus: async (id, trangThai, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [result] = await queryExecutor.query(
      "UPDATE DatPhong SET TrangThai = ? WHERE DatPhong_ID = ?",
      [trangThai, id],
    );
    return result;
  },

  delete: async (id, executor = null) => {
    const queryExecutor = resolveExecutor(executor);
    const [result] = await queryExecutor.query(
      "DELETE FROM DatPhong WHERE DatPhong_ID = ?",
      [id],
    );
    return result;
  },
};

module.exports = DatPhong;
