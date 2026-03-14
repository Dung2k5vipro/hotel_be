const KhachHang = require("../models/khachHang.model");

const getAllKhachHang = async () => {
  return await KhachHang.getAll();
};

const getKhachHangById = async (id) => {
  const khach = await KhachHang.getById(id);
  if (!khach) throw new Error("Không tìm thấy hồ sơ khách hàng.");
  return khach;
};

const searchKhachHang = async (query) => {
  if (!query)
    throw new Error("Vui lòng nhập từ khóa tìm kiếm (CCCD hoặc SĐT).");
  return await KhachHang.search(query);
};

const createKhachHang = async (data) => {
  if (!data.HoTen) throw new Error("Họ tên khách hàng là bắt buộc.");

  // Kiểm tra trùng lặp CCCD nếu có nhập CCCD
  if (data.CCCD) {
    const existing = await KhachHang.getByCCCD(data.CCCD);
    if (existing) throw new Error("Số CCCD này đã tồn tại trong hệ thống.");
  }

  return await KhachHang.create(data);
};

const updateKhachHang = async (id, data) => {
  const existing = await KhachHang.getById(id);
  if (!existing) throw new Error("Không tìm thấy hồ sơ để cập nhật.");

  // Nếu có đổi CCCD, phải đảm bảo CCCD mới không bị trùng với người khác
  if (data.CCCD && data.CCCD !== existing.CCCD) {
    const duplicate = await KhachHang.getByCCCD(data.CCCD);
    if (duplicate)
      throw new Error("Số CCCD này đã được sử dụng cho một hồ sơ khác.");
  }

  return await KhachHang.update(id, data);
};

const deleteKhachHang = async (id) => {
  const existing = await KhachHang.getById(id);
  if (!existing) throw new Error("Không tìm thấy hồ sơ để xóa.");

  // Lưu ý: Ràng buộc DB sẽ tự động chặn xóa nếu khách này đang có đơn Đặt phòng.
  return await KhachHang.delete(id);
};

module.exports = {
  getAllKhachHang,
  getKhachHangById,
  searchKhachHang,
  createKhachHang,
  updateKhachHang,
  deleteKhachHang,
};
