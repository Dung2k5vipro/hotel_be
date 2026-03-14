const db = require("../config/database");

const User = {
  // Tìm user theo tên đăng nhập để Login
  findByUsername: async (username) => {
    const [rows] = await db.query(
      "SELECT * FROM TaiKhoan WHERE TenDangNhap = ?",
      [username],
    );
    return rows[0];
  },

  // Tạo tài khoản mới (Chỉ dành cho Admin)
  create: async (data) => {
    // Sử dụng đúng tên cột MatKhauHash và VaiTro của bạn
    const { TenDangNhap, MatKhauHash, HoTen, VaiTro } = data;

    // TrangThai mặc định là TRUE và NgayTao tự động lấy thời gian hiện tại từ DB rồi nên không cần INSERT
    const [result] = await db.query(
      "INSERT INTO TaiKhoan (TenDangNhap, MatKhauHash, HoTen, VaiTro) VALUES (?, ?, ?, ?)",
      [TenDangNhap, MatKhauHash, HoTen, VaiTro || "NhanVien"],
    );
    return result;
  },
  getAll: async () => {
    const [rows] = await db.query(
      "SELECT TaiKhoan_ID, TenDangNhap, HoTen, VaiTro, TrangThai, NgayTao FROM TaiKhoan",
    );
    return rows;
  },

  // THÊM MỚI: Lấy 1 nhân viên theo ID
  getById: async (id) => {
    const [rows] = await db.query(
      "SELECT TaiKhoan_ID, TenDangNhap, HoTen, VaiTro, TrangThai, NgayTao FROM TaiKhoan WHERE TaiKhoan_ID = ?",
      [id],
    );
    return rows[0];
  },

  // THÊM MỚI: Cập nhật thông tin (Hỗ trợ đổi cả mật khẩu nếu Admin muốn)
  update: async (id, data) => {
    const { HoTen, VaiTro, TrangThai, MatKhauHash } = data;

    let sqlQuery = "UPDATE TaiKhoan SET HoTen=?, VaiTro=?, TrangThai=?";
    let queryParams = [HoTen, VaiTro, TrangThai];

    // Nếu Admin truyền lên mật khẩu mới thì mới cập nhật mật khẩu
    if (MatKhauHash) {
      sqlQuery += ", MatKhauHash=?";
      queryParams.push(MatKhauHash);
    }

    sqlQuery += " WHERE TaiKhoan_ID=?";
    queryParams.push(id);

    const [result] = await db.query(sqlQuery, queryParams);
    return result;
  },

  // THÊM MỚI: Xóa tài khoản
  delete: async (id) => {
    const [result] = await db.query(
      "DELETE FROM TaiKhoan WHERE TaiKhoan_ID=?",
      [id],
    );
    return result;
  },
};

module.exports = User;
