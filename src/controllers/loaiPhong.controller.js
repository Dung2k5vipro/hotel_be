const loaiPhongService = require("../services/loaiPhong.service");

const getAll = async (req, res) => {
  try {
    const data = await loaiPhongService.getAllLoaiPhong();
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getById = async (req, res) => {
  try {
    const data = await loaiPhongService.getLoaiPhongById(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(404).json({ success: false, message: error.message });
  }
};

const create = async (req, res) => {
  try {
    const data = await loaiPhongService.createLoaiPhong(req.body);
    return res.status(201).json({
      success: true,
      message: "Tạo loại phòng thành công!",
      data,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const update = async (req, res) => {
  try {
    const data = await loaiPhongService.updateLoaiPhong(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cập nhật loại phòng thành công!",
      data,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const remove = async (req, res) => {
  try {
    await loaiPhongService.deleteLoaiPhong(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xóa loại phòng thành công!",
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
