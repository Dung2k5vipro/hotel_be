const DatPhong = require("../models/datPhong.model");
const KhachHang = require("../models/khachHang.model");
const Phong = require("../models/phong.model");

const getAllDatPhong = async () => {
  return await DatPhong.getAll();
};

const getDatPhongById = async (id) => {
  const datPhong = await DatPhong.getById(id);
  if (!datPhong) throw new Error("Không tìm thấy thông tin đặt phòng.");
  return datPhong;
};

const checkAvailableRooms = async (ngayNhan, ngayTra, loaiPhong_ID) => {
  // ĐÃ XÓA: Kiểm tra rỗng và so sánh ngày (Joi validator đã lo việc này ở cổng Route)
  return await DatPhong.checkAvailability(ngayNhan, ngayTra, loaiPhong_ID);
};

const createDatPhong = async (data) => {
  const { KhachHang_ID, SoPhong, NgayNhanPhong, NgayTraPhong } = data;

  // ĐÃ XÓA: Kiểm tra thiếu trường dữ liệu (Joi đã chặn)
  // ĐÃ XÓA: Kiểm tra ngày trả > ngày nhận (Joi đã chặn)

  // 1. Kiểm tra Nghiệp vụ: Khách hàng và Phòng có thực sự tồn tại dưới Database không?
  const khachHang = await KhachHang.getById(KhachHang_ID);
  if (!khachHang) throw new Error("Khách hàng không tồn tại trong hệ thống.");

  const phong = await Phong.getBySoPhong(SoPhong);
  if (!phong) throw new Error("Phòng không tồn tại trong hệ thống.");

  // 2. Kiểm tra Nghiệp vụ (CHỐNG OVERBOOKING): Phòng có trống không? [cite: 27, 28]
  const availableRooms = await DatPhong.checkAvailability(
    NgayNhanPhong,
    NgayTraPhong,
  );
  const isRoomAvailable = availableRooms.some((r) => r.SoPhong === SoPhong);

  if (!isRoomAvailable) {
    throw new Error(
      `Phòng ${SoPhong} đã có người đặt trong khoảng thời gian này! Vui lòng chọn phòng khác.`,
    );
  }

  return await DatPhong.create(data);
};

const updateTrangThai = async (id, trangThaiMoi) => {
  // ĐÃ XÓA: Kiểm tra mảng trạng thái hợp lệ (Joi .valid() đã chặn)

  const existing = await DatPhong.getById(id);
  if (!existing) throw new Error("Không tìm thấy đơn đặt phòng.");

  // Logic nghiệp vụ: Không thể phục hồi đơn đã hủy bằng cách Check-in/Check-out
  if (existing.TrangThai === "DaHuy" && trangThaiMoi !== "DaHuy") {
    throw new Error("Không thể thao tác trên đơn đặt phòng đã bị hủy.");
  }

  return await DatPhong.updateStatus(id, trangThaiMoi);
};

module.exports = {
  getAllDatPhong,
  getDatPhongById,
  checkAvailableRooms,
  createDatPhong,
  updateTrangThai,
};
