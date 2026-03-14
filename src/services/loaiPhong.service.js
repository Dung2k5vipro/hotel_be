const LoaiPhong = require("../models/loaiPhong.model");

const getAllLoaiPhong = async () => {
  return await LoaiPhong.getAll();
};

const getLoaiPhongById = async (id) => {
  const loaiPhong = await LoaiPhong.getById(id);
  if (!loaiPhong) {
    throw new Error("Không tìm thấy loại phòng với ID này.");
  }
  return loaiPhong;
};

const createLoaiPhong = async (data) => {
  // Bắt buộc phải có Tên và Giá
  if (!data.TenLoaiPhong || !data.GiaCoBan) {
    throw new Error("Tên loại phòng và Giá cơ bản là bắt buộc.");
  }

  if (data.GiaCoBan < 0) {
    throw new Error("Giá cơ bản không được là số âm.");
  }

  return await LoaiPhong.create(data);
};

const updateLoaiPhong = async (id, data) => {
  // Kiểm tra xem ID có tồn tại trước khi cập nhật không
  const existing = await LoaiPhong.getById(id);
  if (!existing) {
    throw new Error("Không tìm thấy loại phòng để cập nhật.");
  }

  return await LoaiPhong.update(id, data);
};

const deleteLoaiPhong = async (id) => {
  // Kiểm tra xem ID có tồn tại trước khi xóa không
  const existing = await LoaiPhong.getById(id);
  if (!existing) {
    throw new Error("Không tìm thấy loại phòng để xóa.");
  }

  // Lưu ý: Ở hệ thống thực tế, bạn nên kiểm tra xem Loại Phòng này có đang
  // được gắn cho Phòng nào không trước khi cho phép xóa (tránh lỗi khóa ngoại).
  return await LoaiPhong.delete(id);
};

module.exports = {
  getAllLoaiPhong,
  getLoaiPhongById,
  createLoaiPhong,
  updateLoaiPhong,
  deleteLoaiPhong,
};
