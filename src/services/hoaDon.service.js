const HoaDon = require("../models/hoaDon.model");
const DatPhong = require("../models/datPhong.model");
const SuDungDichVu = require("../models/suDungDichVu.model");

// Hàm tổng hợp và xuất hóa đơn
const generateHoaDon = async (datPhongId) => {
  // 1. Lấy thông tin đặt phòng
  const datPhong = await DatPhong.getById(datPhongId);
  if (!datPhong) throw new Error("Không tìm thấy đơn đặt phòng.");

  // 2. Tự động tính Tiền Phòng (Số đêm * Giá)
  const checkIn = new Date(datPhong.NgayNhanPhong);
  const checkOut = new Date(datPhong.NgayTraPhong);
  // Tính số đêm (chênh lệch ngày)
  const diffTime = Math.abs(checkOut - checkIn);
  let soDem = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  if (soDem === 0) soDem = 1; // Nếu nhận và trả trong ngày thì tính 1 đêm

  const tongTienPhong = soDem * datPhong.GiaThucTeMoiDem;

  // 3. Tự động tính Tiền Dịch Vụ
  const danhSachDichVu = await SuDungDichVu.getByDatPhongId(datPhongId);
  let tongTienDichVu = 0;
  danhSachDichVu.forEach((item) => {
    tongTienDichVu += Number(item.ThanhTien);
  });

  // 4. Lưu hoặc cập nhật Hóa Đơn vào Database
  await HoaDon.upsert(datPhongId, tongTienPhong, tongTienDichVu);

  // 5. Trả về kết quả mới nhất (Bao gồm cột TongThanhToan đã được DB tính tự động nhờ STORED)
  return await HoaDon.getByDatPhongId(datPhongId);
};

// Hàm xử lý thanh toán
const payHoaDon = async (hoaDonId) => {
  const hoaDon = await HoaDon.getById(hoaDonId);
  if (!hoaDon) throw new Error("Không tìm thấy hóa đơn này.");
  if (hoaDon.DaThanhToan)
    throw new Error("Hóa đơn này đã được thanh toán trước đó.");

  return await HoaDon.markAsPaid(hoaDonId);
};

module.exports = {
  generateHoaDon,
  payHoaDon,
};
