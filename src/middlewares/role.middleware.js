// Kiểm tra xem User có nằm trong danh sách quyền được phép vào không
const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    // req.user được lấy từ auth.middleware ở bước trước
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền thực hiện hành động này!",
      });
    }
    next(); // Nếu đúng quyền, cho phép đi tiếp
  };
};

module.exports = { checkRole };
