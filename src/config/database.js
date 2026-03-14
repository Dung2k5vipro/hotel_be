const mysql = require("mysql2/promise");
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "hotel_management",
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
});
module.exports = pool;

// Bắn thử một kết nối để kiểm tra lúc khởi động
pool
  .getConnection()
  .then((connection) => {
    console.log("=================================");
    console.log("Kết nối MySQL thành công qua Pool");
    connection.release(); // Trả lại kết nối cho Pool sau khi test xong
  })
  .catch((error) => {
    console.log("=================================");
    console.error("Lỗi kết nối cơ sở dữ liệu:", error.message);
  });

module.exports = pool;
