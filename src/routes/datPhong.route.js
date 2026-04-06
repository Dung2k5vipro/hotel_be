const express = require("express");
const router = express.Router();
const controller = require("../controllers/datPhong.controller");
const validator = require("../validators/datPhong.validator");
const { verifyToken } = require("../middlewares/auth.middleware");

// Tất cả đều được check phòng trống và thao tác tạo đặt phòng, check-in, check-out
router.post(
  "/check-availability",
  verifyToken,
  validator.validateCheckAvailability,
  controller.checkAvailability,
);
router.get("/", verifyToken, controller.getAll);
router.get("/:id", verifyToken, controller.getById);
router.post("/", verifyToken, validator.validateCreate, controller.create);
router.put("/:id", verifyToken, validator.validateCreate, controller.update);
router.put(
  "/:id/status",
  verifyToken,
  validator.validateUpdateStatus,
  controller.updateStatus,
);

module.exports = router;
