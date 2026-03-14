const db = require("../config/database");

const DatPhong = {
  // Lấy danh sách đặt phòng (Nối với bảng Khách Hàng và Phòng để hiển thị cho Lễ tân)
  getAll: async () => {
    const [rows] = await db.query(`
      SELECT dp.*, kh.HoTen, kh.CCCD, p.LoaiPhong_ID 
      FROM DatPhong dp
      JOIN KhachHang kh ON dp.KhachHang_ID = kh.KhachHang_ID
      JOIN Phong p ON dp.SoPhong = p.SoPhong
      ORDER BY dp.NgayNhanPhong DESC
    `);
    return rows;
  },

  getById: async (id) => {
    const [rows] = await db.query(
      `
      SELECT dp.*, kh.HoTen, kh.ThongTinLienHe, p.LoaiPhong_ID 
      FROM DatPhong dp
      JOIN KhachHang kh ON dp.KhachHang_ID = kh.KhachHang_ID
      JOIN Phong p ON dp.SoPhong = p.SoPhong
      WHERE dp.DatPhong_ID = ?
    `,
      [id],
    );
    return rows[0];
  },

  // THUẬT TOÁN TÌM PHÒNG TRỐNG (Chống Overbooking)
  checkAvailability: async (ngayNhan, ngayTra, loaiPhong_ID = null) => {
    let sqlQuery = `
      SELECT p.SoPhong, lp.TenLoaiPhong, lp.GiaCoBan
      FROM Phong p
      JOIN LoaiPhong lp ON p.LoaiPhong_ID = lp.LoaiPhong_ID
      WHERE p.TrangThai != 'BaoTri'
      AND p.SoPhong NOT IN (
        SELECT SoPhong 
        FROM DatPhong
        WHERE TrangThai IN ('DaDat', 'DaNhanPhong')
        AND (NgayNhanPhong < ?) AND (NgayTraPhong > ?)
      )
    `;
    const queryParams = [ngayTra, ngayNhan];

    if (loaiPhong_ID) {
      sqlQuery += ` AND p.LoaiPhong_ID = ?`;
      queryParams.push(loaiPhong_ID);
    }

    const [rows] = await db.query(sqlQuery, queryParams);
    return rows;
  },

  create: async (data) => {
    const {
      KhachHang_ID,
      SoPhong,
      NgayNhanPhong,
      NgayTraPhong,
      GiaThucTeMoiDem,
      TrangThai = "DaDat",
    } = data;
    const [result] = await db.query(
      `INSERT INTO DatPhong (KhachHang_ID, SoPhong, NgayNhanPhong, NgayTraPhong, GiaThucTeMoiDem, TrangThai) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        KhachHang_ID,
        SoPhong,
        NgayNhanPhong,
        NgayTraPhong,
        GiaThucTeMoiDem,
        TrangThai,
      ],
    );
    return result;
  },

  // Cập nhật trạng thái (Dành cho các thao tác Check-in, Check-out, Hủy)
  updateStatus: async (id, trangThai) => {
    const [result] = await db.query(
      "UPDATE DatPhong SET TrangThai = ? WHERE DatPhong_ID = ?",
      [trangThai, id],
    );
    return result;
  },
};

module.exports = DatPhong;
