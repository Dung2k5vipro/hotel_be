const publicLoaiPhongService = require("../services/publicLoaiPhong.service");

const getAll = async (req, res) => {
  try {
    const data = await publicLoaiPhongService.getPublicLoaiPhongList();
    const safeData = Array.isArray(data) ? data : [];

    if (safeData.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Chưa có loại phòng nào.",
        data: safeData,
      });
    }

    return res.status(200).json({ success: true, data: safeData });
  } catch (error) {
    console.error("[PublicLoaiPhongController.getAll] Lỗi:", error);
    return res.status(500).json({
      success: false,
      message: "Không thể tải danh sách loại phòng.",
    });
  }
};

const getById = async (req, res) => {
  try {
    const data = await publicLoaiPhongService.getPublicLoaiPhongById(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    if (error.message === "Không tìm thấy loại phòng.") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    console.error("[PublicLoaiPhongController.getById] Lỗi:", error);
    return res.status(500).json({
      success: false,
      message: "Không thể tải chi tiết loại phòng.",
    });
  }
};

module.exports = {
  getAll,
  getById,
};
