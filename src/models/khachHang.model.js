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
    const { HoTen, CCCD, ThongTinLienHe, QuocTich } = data;

    const [result] = await db.query(
      "INSERT INTO KhachHang (HoTen, CCCD, ThongTinLienHe, QuocTich) VALUES (?, ?, ?, ?)",
      [HoTen, CCCD, ThongTinLienHe, QuocTich],
    );
    return result;
  },

  update: async (id, data) => {
    const { HoTen, CCCD, ThongTinLienHe, QuocTich } = data;

    const [result] = await db.query(
      "UPDATE KhachHang SET HoTen=?, CCCD=?, ThongTinLienHe=?, QuocTich=? WHERE KhachHang_ID=?",
      [HoTen, CCCD, ThongTinLienHe, QuocTich, id],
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
