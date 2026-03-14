const express = require("express");
const router = express.Router();
const controller = require("../controllers/khachHang.controller");
const validator = require("../validators/khachHang.validator");
const { verifyToken } = require("../middlewares/auth.middleware");
const { checkRole } = require("../middlewares/role.middleware");

// Tất cả đều được tìm kiếm và tạo mới khách hàng
router.get("/", verifyToken, controller.getAll);
router.get("/search", verifyToken, controller.search);
router.get("/:id", verifyToken, controller.getById);
router.post("/", verifyToken, validator.validateKhachHang, controller.create);
router.put("/:id", verifyToken, validator.validateKhachHang, controller.update);

// CHỈ ADMIN mới được xóa hẳn hồ sơ khách hàng
router.delete("/:id", verifyToken, checkRole(["Admin"]), controller.remove);

module.exports = router;
