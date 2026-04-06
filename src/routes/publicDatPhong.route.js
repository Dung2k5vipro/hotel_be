const express = require("express");
const router = express.Router();
const controller = require("../controllers/publicDatPhong.controller");
const validator = require("../validators/publicDatPhong.validator");

router.post(
  "/check-availability",
  validator.validateCheckAvailability,
  controller.checkAvailability,
);
router.post(
  "/request",
  validator.validateRequestBooking,
  controller.requestBooking,
);

module.exports = router;
