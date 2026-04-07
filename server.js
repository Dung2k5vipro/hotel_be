require("dotenv").config();
const app = require("./src/app");
const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => {
  console.log(`\nServer chạy thành công tại cổng ${PORT}`);
  console.log(`Link test: http://localhost:${PORT}`);
});
