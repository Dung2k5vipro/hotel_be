const jwt = require("jsonwebtoken");
const JWT_SECRET = "khach_san_bi_mat_123!@#";

const verifyToken = (req, res, next) => {
  // Frontend sẽ gửi Token qua Header Authorization: Bearer <token>
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Bạn chưa đăng nhập. Vui lòng cung cấp Token!",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    // Giải mã thẻ Token
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // Dán thông tin user (ID, Role) vào request để các tầng sau dùng
    next(); // Cho phép đi tiếp vào Controller
  } catch (error) {
    return res
      .status(403)
      .json({ success: false, message: "Token không hợp lệ hoặc đã hết hạn!" });
  }
};

module.exports = { verifyToken };
