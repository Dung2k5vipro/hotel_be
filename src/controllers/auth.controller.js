const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

// Khóa bí mật (Thực tế nên lưu trong file .env)
const JWT_SECRET = "khach_san_bi_mat_123!@#";

const login = async (req, res) => {
  try {
    const { TenDangNhap, MatKhau } = req.body;

    // 1. Kiểm tra tài khoản
    const user = await User.findByUsername(TenDangNhap);
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Tên đăng nhập không tồn tại!" });
    }

    // 2. KIỂM TRA TRẠNG THÁI: Nếu nhân viên đã nghỉ việc (TrangThai = 0/false) thì chặn luôn
    if (!user.TrangThai) {
      return res.status(403).json({
        success: false,
        message: "Tài khoản của bạn đã bị khóa hoặc vô hiệu hóa!",
      });
    }

    // 3. Kiểm tra mật khẩu (So sánh với cột MatKhauHash)
    const isMatch = await bcrypt.compare(MatKhau, user.MatKhauHash);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Mật khẩu không chính xác!" });
    }

    // 4. Tạo thẻ Token
    const token = jwt.sign(
      { userId: user.TaiKhoan_ID, role: user.VaiTro, name: user.HoTen },
      JWT_SECRET,
      { expiresIn: "8h" },
    );

    res.status(200).json({
      success: true,
      message: "Đăng nhập thành công!",
      token: token,
      user: {
        HoTen: user.HoTen,
        VaiTro: user.VaiTro,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const register = async (req, res) => {
  try {
    const { TenDangNhap, MatKhau, HoTen, VaiTro } = req.body;

    // Mã hóa mật khẩu
    const salt = await bcrypt.genSalt(10);
    const MatKhauHash = await bcrypt.hash(MatKhau, salt);

    // Truyền MatKhauHash xuống Model
    await User.create({ TenDangNhap, MatKhauHash, HoTen, VaiTro });

    res
      .status(201)
      .json({ success: true, message: "Tạo tài khoản nhân viên thành công!" });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Lỗi tạo tài khoản (Có thể trùng Tên đăng nhập).",
    });
  }
};

// Lấy danh sách tất cả tài khoản
const getAllUsers = async (req, res) => {
  try {
    const users = await User.getAll();
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Cập nhật thông tin nhân viên (Đổi tên, Đổi quyền, Khóa tài khoản, Đổi pass)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { HoTen, VaiTro, TrangThai, MatKhauMoi } = req.body;

    // Kiểm tra user có tồn tại không
    const existingUser = await User.getById(id);
    if (!existingUser) {
      return res
        .status(404)
        .json({
          success: false,
          message: "Không tìm thấy tài khoản nhân viên.",
        });
    }

    // Nếu Admin muốn đổi mật khẩu cho nhân viên
    let MatKhauHash = null;
    if (MatKhauMoi) {
      const salt = await bcrypt.genSalt(10);
      MatKhauHash = await bcrypt.hash(MatKhauMoi, salt);
    }

    await User.update(id, {
      HoTen,
      VaiTro,
      TrangThai,
      MatKhauHash,
    });

    res
      .status(200)
      .json({
        success: true,
        message: "Cập nhật thông tin tài khoản thành công!",
      });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Xóa nhân viên
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Lưu ý: Không cho phép Admin tự xóa chính mình để tránh sập hệ thống
    if (req.user.userId === parseInt(id)) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Bạn không thể tự xóa tài khoản của chính mình!",
        });
    }

    await User.delete(id);
    res
      .status(200)
      .json({ success: true, message: "Xóa tài khoản thành công!" });
  } catch (error) {
    // Bắt lỗi Foreign Key của MySQL
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(400).json({
        success: false,
        message:
          "Không thể xóa! Nhân viên này đã từng tham gia tạo dữ liệu (Khách hàng, Hóa đơn). Vui lòng dùng chức năng 'Khóa tài khoản' thay vì Xóa.",
      });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// Nhớ xuất (export) thêm các hàm mới này ra nhé
module.exports = { login, register, getAllUsers, updateUser, deleteUser };
