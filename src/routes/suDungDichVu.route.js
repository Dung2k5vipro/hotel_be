const express = require("express");
const router = express.Router();
const controller = require("../controllers/suDungDichVu.controller");
const validator = require("../validators/suDungDichVu.validator");
const { verifyToken } = require("../middlewares/auth.middleware");
const { checkRole } = require("../middlewares/role.middleware");

router.get("/", verifyToken, controller.getAll);
router.get("/reservation/:datPhongId", verifyToken, controller.getByDatPhong);
router.post("/", verifyToken, validator.validateSuDung, controller.create);

// BẢO MẬT CHỐNG THẤT THOÁT: Chỉ Admin mới được xóa dịch vụ (Lễ tân nhập sai phải báo Quản lý xóa)
router.delete("/:id", verifyToken, checkRole(["Admin"]), controller.remove);

module.exports = router;
