const Phong = require("../models/phong.model");
const LoaiPhong = require("../models/loaiPhong.model"); // Cần import để kiểm tra khóa ngoại

const getAllPhong = async () => {
  return await Phong.getAll();
};

const getPhongBySoPhong = async (soPhong) => {
  const phong = await Phong.getBySoPhong(soPhong);
  if (!phong) {
    throw new Error("Không tìm thấy phòng với Số phòng này.");
  }
  return phong;
};

const createPhong = async (data) => {
  if (!data.SoPhong || !data.LoaiPhong_ID) {
    throw new Error("Số phòng và Loại phòng (ID) là bắt buộc.");
  }

  // 1. Kiểm tra xem Số phòng đã tồn tại chưa (tránh lỗi trùng Khóa chính)
  const existingPhong = await Phong.getBySoPhong(data.SoPhong);
  if (existingPhong) {
    throw new Error("Số phòng này đã tồn tại trong hệ thống.");
  }

  // 2. Kiểm tra xem LoaiPhong_ID có tồn tại không (tránh lỗi Khóa ngoại)
  const existingLoaiPhong = await LoaiPhong.getById(data.LoaiPhong_ID);
  if (!existingLoaiPhong) {
    throw new Error("Loại phòng (ID) không tồn tại.");
  }

  // 3. Kiểm tra Trạng thái hợp lệ (ENUM)
  const validStatus = ["Trong", "DangO", "CanDon", "BaoTri"];
  if (data.TrangThai && !validStatus.includes(data.TrangThai)) {
    throw new Error("Trạng thái phòng không hợp lệ.");
  }

  return await Phong.create(data);
};

const updatePhong = async (soPhong, data) => {
  const existing = await Phong.getBySoPhong(soPhong);
  if (!existing) {
    throw new Error("Không tìm thấy phòng để cập nhật.");
  }

  // Nếu có cập nhật trạng thái, kiểm tra tính hợp lệ
  const validStatus = ["Trong", "DangO", "CanDon", "BaoTri"];
  if (data.TrangThai && !validStatus.includes(data.TrangThai)) {
    throw new Error("Trạng thái phòng không hợp lệ.");
  }

  return await Phong.update(soPhong, data);
};

const deletePhong = async (soPhong) => {
  const existing = await Phong.getBySoPhong(soPhong);
  if (!existing) {
    throw new Error("Không tìm thấy phòng để xóa.");
  }
  return await Phong.delete(soPhong);
};

module.exports = {
  getAllPhong,
  getPhongBySoPhong,
  createPhong,
  updatePhong,
  deletePhong,
};
