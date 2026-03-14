const express = require("express");
const router = express.Router();
const controller = require("../controllers/auth.controller");
const { verifyToken } = require("../middlewares/auth.middleware");
const { checkRole } = require("../middlewares/role.middleware");

// API Đăng nhập KHÔNG CẦN Token (Bất kỳ ai cũng gọi được để lấy Token)
// SỬA LẠI THÀNH /login Ở ĐÂY:
router.post("/login", controller.login);

// API Đăng ký tài khoản: Phải có Token của ADMIN mới được tạo tài khoản cho người khác
router.get("/users", verifyToken, checkRole(["Admin"]), controller.getAllUsers);

// Tạo nhân viên mới
router.post(
  "/register",
  verifyToken,
  checkRole(["Admin"]),
  controller.register,
);

// Cập nhật nhân viên (Truyền lên: HoTen, VaiTro, TrangThai, MatKhauMoi)
router.put(
  "/users/:id",
  verifyToken,
  checkRole(["Admin"]),
  controller.updateUser,
);

// Xóa nhân viên
router.delete(
  "/users/:id",
  verifyToken,
  checkRole(["Admin"]),
  controller.deleteUser,
);

module.exports = router;
