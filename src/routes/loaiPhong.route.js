const express = require("express");
const router = express.Router();
const controller = require("../controllers/loaiPhong.controller");
const validator = require("../validators/loaiPhong.validator");
const { verifyToken } = require("../middlewares/auth.middleware");
const { checkRole } = require("../middlewares/role.middleware");

// Cả Admin và Nhân viên đều xem được danh sách loại phòng
router.get("/", verifyToken, controller.getAll);
router.get("/:id", verifyToken, controller.getById);

// CHỈ ADMIN mới được tạo, sửa, xóa loại phòng
router.post(
  "/",
  verifyToken,
  checkRole(["Admin"]),
  validator.validateLoaiPhong,
  controller.create,
);
router.put(
  "/:id",
  verifyToken,
  checkRole(["Admin"]),
  validator.validateLoaiPhong,
  controller.update,
);
router.delete("/:id", verifyToken, checkRole(["Admin"]), controller.remove);

module.exports = router;
