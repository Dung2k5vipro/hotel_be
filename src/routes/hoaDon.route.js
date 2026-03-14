const express = require("express");
const router = express.Router();
const controller = require("../controllers/hoaDon.controller");
const validator = require("../validators/hoaDon.validator");
const { verifyToken } = require("../middlewares/auth.middleware");

// Việc xuất hóa đơn và thanh toán thì ai cũng được làm
router.get(
  "/reservation/:datPhongId",
  verifyToken,
  validator.validateGenerate,
  controller.getInvoiceByDatPhong,
);
router.put("/:id/pay", verifyToken, controller.processPayment);

module.exports = router;
