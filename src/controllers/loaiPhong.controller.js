const loaiPhongService = require("../services/loaiPhong.service");

const getAll = async (req, res) => {
  try {
    const data = await loaiPhongService.getAllLoaiPhong();
    res.status(200).json({ success: true, data: data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getById = async (req, res) => {
  try {
    const data = await loaiPhongService.getLoaiPhongById(req.params.id);
    res.status(200).json({ success: true, data: data });
  } catch (error) {
    // Nếu lỗi do Service ném ra (không tìm thấy), trả về 404
    res.status(404).json({ success: false, message: error.message });
  }
};

const create = async (req, res) => {
  try {
    const result = await loaiPhongService.createLoaiPhong(req.body);
    res.status(201).json({
      success: true,
      message: "Tạo loại phòng thành công!",
      data: { id: result.insertId, ...req.body },
    });
  } catch (error) {
    // Lỗi dữ liệu đầu vào (Bad Request)
    res.status(400).json({ success: false, message: error.message });
  }
};

const update = async (req, res) => {
  try {
    await loaiPhongService.updateLoaiPhong(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: "Cập nhật loại phòng thành công!",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const remove = async (req, res) => {
  try {
    await loaiPhongService.deleteLoaiPhong(req.params.id);
    res.status(200).json({
      success: true,
      message: "Xóa loại phòng thành công!",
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
