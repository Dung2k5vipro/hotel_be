const express = require("express");
const router = express.Router();
const controller = require("../controllers/dichVu.controller");
const validator = require("../validators/dichVu.validator");
const { verifyToken } = require("../middlewares/auth.middleware");
const { checkRole } = require("../middlewares/role.middleware");

// Nhân viên xem menu để bán cho khách
router.get("/", verifyToken, controller.getAll);
router.get("/:id", verifyToken, controller.getById);

// CHỈ ADMIN mới được đổi giá, thêm món, xóa món khỏi Menu
router.post(
  "/",
  verifyToken,
  checkRole(["Admin"]),
  validator.validateDichVu,
  controller.create,
);
router.put(
  "/:id",
  verifyToken,
  checkRole(["Admin"]),
  validator.validateDichVu,
  controller.update,
);
router.delete("/:id", verifyToken, checkRole(["Admin"]), controller.remove);

module.exports = router;
