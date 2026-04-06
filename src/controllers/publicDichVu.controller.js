const publicDichVuService = require("../services/publicDichVu.service");

const getAll = async (req, res) => {
  try {
    const data = await publicDichVuService.getPublicDichVuList();
    const safeData = Array.isArray(data) ? data : [];

    if (safeData.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Danh mục dịch vụ đang trống.",
        data: safeData,
      });
    }

    return res.status(200).json({ success: true, data: safeData });
  } catch (error) {
    console.error("[PublicDichVuController.getAll] Lỗi:", error);
    return res.status(500).json({
      success: false,
      message: "Không thể tải danh sách dịch vụ.",
    });
  }
};

module.exports = {
  getAll,
};
