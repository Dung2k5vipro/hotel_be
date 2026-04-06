const datPhongService = require("../services/datPhong.service");

const checkAvailability = async (req, res) => {
  try {
    const { ngayNhanPhong, ngayTraPhong, loaiPhong_ID } = req.body;
    const data = await datPhongService.checkAvailableRooms(
      ngayNhanPhong,
      ngayTraPhong,
      loaiPhong_ID,
    );

    if (data.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Không có phòng trống trong giai đoạn này.",
        data,
      });
    }

    return res.status(200).json({ success: true, total: data.length, data });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getAll = async (req, res) => {
  try {
    const data = await datPhongService.getAllDatPhong();
    if (data.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Chưa có đơn đặt phòng nào.",
        data,
      });
    }

    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getById = async (req, res) => {
  try {
    const data = await datPhongService.getDatPhongById(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(404).json({ success: false, message: error.message });
  }
};

const create = async (req, res) => {
  try {
    const data = await datPhongService.createDatPhong(req.body);
    return res.status(201).json({
      success: true,
      message: "Đặt phòng thành công!",
      data,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const update = async (req, res) => {
  try {
    const data = await datPhongService.updateDatPhong(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cập nhật đặt phòng thành công!",
      data,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const updateStatus = async (req, res) => {
  try {
    const { TrangThai } = req.body;
    const data = await datPhongService.updateTrangThai(req.params.id, TrangThai);
    return res.status(200).json({
      success: true,
      message: `Cập nhật trạng thái thành '${TrangThai}' thành công!`,
      data,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  checkAvailability,
  getAll,
  getById,
  create,
  update,
  updateStatus,
};
