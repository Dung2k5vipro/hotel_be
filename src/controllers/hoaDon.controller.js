const hoaDonService = require("../services/hoaDon.service");

// Lấy (hoặc tạo mới) hóa đơn cho 1 phòng
const getInvoiceByDatPhong = async (req, res) => {
  try {
    const datPhongId = req.params.datPhongId;
    const invoice = await hoaDonService.generateHoaDon(datPhongId);

    res.status(200).json({
      success: true,
      message: "Tổng hợp chi phí hóa đơn thành công!",
      data: invoice,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Xác nhận khách đã thanh toán
const processPayment = async (req, res) => {
  try {
    const hoaDonId = req.params.id;
    await hoaDonService.payHoaDon(hoaDonId);

    res.status(200).json({
      success: true,
      message: "Thanh toán hóa đơn thành công! Khách hàng có thể Check-out.",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getInvoiceByDatPhong,
  processPayment,
};
