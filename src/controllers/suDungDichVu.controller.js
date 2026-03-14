const suDungDichVuService = require("../services/suDungDichVu.service");

const getAll = async (req, res) => {
  try {
    const data = await suDungDichVuService.getAllSuDungDichVu();
    if (data.length === 0)
      return res.status(200).json({
        success: true,
        message: "Chưa có dịch vụ nào được sử dụng.",
        data: data,
      });
    res.status(200).json({ success: true, data: data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getByDatPhong = async (req, res) => {
  try {
    const data = await suDungDichVuService.getDichVuByDatPhong(
      req.params.datPhongId,
    );
    if (data.length === 0)
      return res.status(200).json({
        success: true,
        message: "Phòng này chưa sử dụng dịch vụ nào.",
        data: data,
      });
    res.status(200).json({ success: true, data: data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const create = async (req, res) => {
  try {
    const result = await suDungDichVuService.createSuDungDichVu(req.body);
    res.status(201).json({
      success: true,
      message: "Ghi nhận dịch vụ thành công!",
      data: { id: result.insertId, ...req.body },
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const remove = async (req, res) => {
  try {
    await suDungDichVuService.deleteSuDungDichVu(req.params.id);
    res
      .status(200)
      .json({ success: true, message: "Đã hủy phiếu dịch vụ thành công!" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getAll, getByDatPhong, create, remove };
