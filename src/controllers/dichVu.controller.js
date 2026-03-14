const dichVuService = require("../services/dichVu.service");

const getAll = async (req, res) => {
  try {
    const data = await dichVuService.getAllDichVu();
    if (data.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Danh mục dịch vụ đang trống.",
        data: data,
      });
    }
    res.status(200).json({ success: true, data: data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getById = async (req, res) => {
  try {
    const data = await dichVuService.getDichVuById(req.params.id);
    res.status(200).json({ success: true, data: data });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

const create = async (req, res) => {
  try {
    const result = await dichVuService.createDichVu(req.body);
    res.status(201).json({
      success: true,
      message: "Thêm dịch vụ mới thành công!",
      data: { id: result.insertId, ...req.body },
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const update = async (req, res) => {
  try {
    await dichVuService.updateDichVu(req.params.id, req.body);
    res
      .status(200)
      .json({ success: true, message: "Cập nhật dịch vụ thành công!" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const remove = async (req, res) => {
  try {
    await dichVuService.deleteDichVu(req.params.id);
    res.status(200).json({ success: true, message: "Xóa dịch vụ thành công!" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getAll, getById, create, update, remove };
