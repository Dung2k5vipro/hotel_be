const db = require("../config/database");

const KhachHang = {
  getAll: async () => {
    // Sắp xếp người mới tạo lên đầu
    const [rows] = await db.query(
      "SELECT * FROM KhachHang ORDER BY NgayTao DESC",
    );
    return rows;
  },

  getById: async (id) => {
    const [rows] = await db.query(
      "SELECT * FROM KhachHang WHERE KhachHang_ID = ?",
      [id],
    );
    return rows[0];
  },

  // Hàm hỗ trợ kiểm tra trùng CCCD
  getByCCCD: async (cccd) => {
    const [rows] = await db.query("SELECT * FROM KhachHang WHERE CCCD = ?", [
      cccd,
    ]);
    return rows[0];
  },

  // Hàm hỗ trợ kiểm tra theo Email
  getByEmail: async (email) => {
    const [rows] = await db.query("SELECT * FROM KhachHang WHERE Email = ?", [
      email,
    ]);
    return rows[0];
  },

  // Hàm hỗ trợ kiểm tra theo Thông tin liên hệ
  getByThongTinLienHe: async (thongTinLienHe) => {
    const [rows] = await db.query(
      "SELECT * FROM KhachHang WHERE ThongTinLienHe = ?",
      [thongTinLienHe],
    );
    return rows[0];
  },

  // Hàm tìm kiếm theo CCCD hoặc Thông tin liên hệ (SĐT/Email)
  search: async (query) => {
    const searchTerm = `%${query}%`;
    const [rows] = await db.query(
      "SELECT * FROM KhachHang WHERE CCCD LIKE ? OR ThongTinLienHe LIKE ?",
      [searchTerm, searchTerm],
    );
    return rows;
  },

  create: async (data) => {
    // Sửa lại cho khớp với cấu trúc Database
    const { HoTen, CCCD, ThongTinLienHe, QuocTich, Email = null } = data;

    const [result] = await db.query(
      "INSERT INTO KhachHang (HoTen, CCCD, ThongTinLienHe, QuocTich, Email) VALUES (?, ?, ?, ?, ?)",
      [HoTen, CCCD, ThongTinLienHe, QuocTich, Email],
    );
    return result;
  },

  createPublic: async (data) => {
    const { HoTen, CCCD, ThongTinLienHe, QuocTich, Email } = data;

    const [result] = await db.query(
      "INSERT INTO KhachHang (HoTen, CCCD, ThongTinLienHe, QuocTich, Email) VALUES (?, ?, ?, ?, ?)",
      [HoTen, CCCD, ThongTinLienHe, QuocTich, Email],
    );
    return result;
  },

  update: async (id, data) => {
    const { HoTen, CCCD, ThongTinLienHe, QuocTich, Email = null } = data;

    const [result] = await db.query(
      "UPDATE KhachHang SET HoTen=?, CCCD=?, ThongTinLienHe=?, QuocTich=?, Email=? WHERE KhachHang_ID=?",
      [HoTen, CCCD, ThongTinLienHe, QuocTich, Email, id],
    );
    return result;
  },

  delete: async (id) => {
    const [result] = await db.query(
      "DELETE FROM KhachHang WHERE KhachHang_ID=?",
      [id],
    );
    return result;
  },
};

module.exports = KhachHang;
