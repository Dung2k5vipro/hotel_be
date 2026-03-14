const express = require("express");
const app = express();

// Middleware: Giúp server đọc được dữ liệu JSON từ Client gửi lên
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import trạm trung chuyển routes
const routes = require("./routes/index");

// Gắn toàn bộ routes vào tiền tố '/api'

app.use("/api", routes);

// Bắt lỗi 404 nếu người dùng gõ sai đường dẫn
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Đường dẫn không tồn tại (404 Not Found)",
  });
});

module.exports = app;
