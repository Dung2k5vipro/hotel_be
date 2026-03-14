const express = require("express");
const router = express.Router();
const controller = require("../controllers/phong.controller");
const validator = require("../validators/phong.validator");
const { verifyToken } = require("../middlewares/auth.middleware");
const { checkRole } = require("../middlewares/role.middleware");

router.get("/", verifyToken, controller.getAll);
router.get("/:soPhong", verifyToken, controller.getById);

// CHỈ ADMIN mới được thêm, sửa, xóa phòng vật lý
router.post(
  "/",
  verifyToken,
  checkRole(["Admin"]),
  validator.validatePhong,
  controller.create,
);
router.put(
  "/:soPhong",
  verifyToken,
  checkRole(["Admin"]),
  validator.validatePhong,
  controller.update,
);
router.delete(
  "/:soPhong",
  verifyToken,
  checkRole(["Admin"]),
  controller.remove,
);

module.exports = router;
