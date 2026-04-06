//const cors = require("cors");
const express = require("express");

const authRoute = require("./auth.route");
const loaiPhongRoute = require("./loaiPhong.route");
const phongRoute = require("./phong.route");
const khachHangRoute = require("./khachHang.route");
const datPhongRoute = require("./datPhong.route");
const dichVuRoute = require("./dichVu.route");
const suDungDichVuRoute = require("./suDungDichVu.route");
const hoaDonRoute = require("./hoaDon.route");
const publicLoaiPhongRoute = require("./publicLoaiPhong.route");
const publicDichVuRoute = require("./publicDichVu.route");
const publicDatPhongRoute = require("./publicDatPhong.route");
const router = express.Router();
router.use("/auth", authRoute);
router.use("/loai-phong", loaiPhongRoute);
router.use("/phong", phongRoute);
router.use("/khach-hang", khachHangRoute);
router.use("/dat-phong", datPhongRoute);
router.use("/dich-vu", dichVuRoute);
router.use("/su-dung-dich-vu", suDungDichVuRoute);
router.use("/hoa-don", hoaDonRoute);
router.use("/public/loai-phong", publicLoaiPhongRoute);
router.use("/public/dich-vu", publicDichVuRoute);
router.use("/public/dat-phong", publicDatPhongRoute);
router.get("/", (req, res) => {
  res.json({ message: "API working" });
});

module.exports = router;
