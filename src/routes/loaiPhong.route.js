const express = require("express");
const router = express.Router();
const controller = require("../controllers/loaiPhong.controller");
const validator = require("../validators/loaiPhong.validator");
const { verifyToken } = require("../middlewares/auth.middleware");
const { checkRole } = require("../middlewares/role.middleware");

router.get("/", verifyToken, controller.getAll);
router.get("/:id", verifyToken, controller.getById);

router.post(
  "/",
  verifyToken,
  checkRole(["Admin"]),
  validator.validateLoaiPhongCreate,
  controller.create,
);
router.put(
  "/:id",
  verifyToken,
  checkRole(["Admin"]),
  validator.validateLoaiPhongUpdate,
  controller.update,
);
router.delete("/:id", verifyToken, checkRole(["Admin"]), controller.remove);

module.exports = router;
