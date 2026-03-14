const DichVu = require("../models/dichVu.model");

const getAllDichVu = async () => {
  return await DichVu.getAll();
};

const getDichVuById = async (id) => {
  const dichVu = await DichVu.getById(id);
  if (!dichVu) throw new Error("Không tìm thấy dịch vụ này.");
  return dichVu;
};

const createDichVu = async (data) => {
  return await DichVu.create(data);
};

const updateDichVu = async (id, data) => {
  const existing = await DichVu.getById(id);
  if (!existing) throw new Error("Không tìm thấy dịch vụ để cập nhật.");

  return await DichVu.update(id, data);
};

const deleteDichVu = async (id) => {
  const existing = await DichVu.getById(id);
  if (!existing) throw new Error("Không tìm thấy dịch vụ để xóa.");

  // Hệ thống DB sẽ tự chặn nếu dịch vụ này đã từng được khách hàng sử dụng (khóa ngoại)
  return await DichVu.delete(id);
};

module.exports = {
  getAllDichVu,
  getDichVuById,
  createDichVu,
  updateDichVu,
  deleteDichVu,
};
