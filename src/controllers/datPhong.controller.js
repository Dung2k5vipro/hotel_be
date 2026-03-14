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
        data: data,
      });
    }
    res.status(200).json({ success: true, total: data.length, data: data });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getAll = async (req, res) => {
  try {
    const data = await datPhongService.getAllDatPhong();
    if (data.length === 0)
      return res.status(200).json({
        success: true,
        message: "Chưa có đơn đặt phòng nào.",
        data: data,
      });
    res.status(200).json({ success: true, data: data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getById = async (req, res) => {
  try {
    const data = await datPhongService.getDatPhongById(req.params.id);
    res.status(200).json({ success: true, data: data });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

const create = async (req, res) => {
  try {
    const result = await datPhongService.createDatPhong(req.body);
    res.status(201).json({
      success: true,
      message: "Đặt phòng thành công!",
      data: { id: result.insertId, ...req.body },
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateStatus = async (req, res) => {
  try {
    const { TrangThai } = req.body;
    await datPhongService.updateTrangThai(req.params.id, TrangThai);
    res.status(200).json({
      success: true,
      message: `Cập nhật trạng thái thành '${TrangThai}' thành công!`,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { checkAvailability, getAll, getById, create, updateStatus };
