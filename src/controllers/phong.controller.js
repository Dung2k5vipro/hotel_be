const phongService = require("../services/phong.service");

const getAll = async (req, res) => {
  try {
    const data = await phongService.getAllPhong();
    res.status(200).json({ success: true, data: data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getById = async (req, res) => {
  try {
    const data = await phongService.getPhongBySoPhong(req.params.soPhong);
    res.status(200).json({ success: true, data: data });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

const create = async (req, res) => {
  try {
    await phongService.createPhong(req.body);
    res.status(201).json({
      success: true,
      message: "Tạo phòng mới thành công!",
      data: req.body,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const update = async (req, res) => {
  try {
    await phongService.updatePhong(req.params.soPhong, req.body);
    res.status(200).json({
      success: true,
      message: "Cập nhật thông tin phòng thành công!",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const remove = async (req, res) => {
  try {
    await phongService.deletePhong(req.params.soPhong);
    res.status(200).json({
      success: true,
      message: "Xóa phòng thành công!",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
