const khachHangService = require("../services/khachHang.service");

const getAll = async (req, res) => {
  try {
    const data = await khachHangService.getAllKhachHang();

    // Yêu cầu: Thông báo rõ ràng nếu danh sách rỗng
    if (data.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Chưa có hồ sơ khách hàng nào trong hệ thống.",
        data: data,
      });
    }

    res.status(200).json({
      success: true,
      message: "Lấy danh sách thành công!",
      data: data,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getById = async (req, res) => {
  try {
    const data = await khachHangService.getKhachHangById(req.params.id);
    res.status(200).json({ success: true, data: data });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

const search = async (req, res) => {
  try {
    // Lấy từ khóa từ query (VD: /api/khach-hang/search?query=0123)
    const query = req.query.query;
    const data = await khachHangService.searchKhachHang(query);

    if (data.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Không tìm thấy khách hàng nào khớp với từ khóa.",
        data: data,
      });
    }
    res
      .status(200)
      .json({ success: true, message: "Tìm kiếm thành công!", data: data });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const create = async (req, res) => {
  try {
    const result = await khachHangService.createKhachHang(req.body);
    res.status(201).json({
      success: true,
      message: "Tạo hồ sơ khách hàng mới thành công!",
      data: { id: result.insertId, ...req.body },
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const update = async (req, res) => {
  try {
    await khachHangService.updateKhachHang(req.params.id, req.body);
    res
      .status(200)
      .json({ success: true, message: "Cập nhật hồ sơ thành công!" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const remove = async (req, res) => {
  try {
    await khachHangService.deleteKhachHang(req.params.id);
    res
      .status(200)
      .json({ success: true, message: "Xóa hồ sơ khách hàng thành công!" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getAll, getById, search, create, update, remove };
