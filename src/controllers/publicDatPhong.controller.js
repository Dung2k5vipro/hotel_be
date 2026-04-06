const publicDatPhongService = require("../services/publicDatPhong.service");

const checkAvailability = async (req, res) => {
  try {
    const { loaiPhongId, ngayNhanPhong, ngayTraPhong, soNguoi } = req.body;
    const result = await publicDatPhongService.checkAvailability({
      loaiPhongId,
      ngayNhanPhong,
      ngayTraPhong,
      soNguoi,
    });

    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const requestBooking = async (req, res) => {
  try {
    const data = await publicDatPhongService.createPublicRequest(req.body);
    return res.status(201).json({
      success: true,
      message: "Gửi yêu cầu đặt phòng thành công.",
      data,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  checkAvailability,
  requestBooking,
};
