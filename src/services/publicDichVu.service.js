const db = require("../config/database");

const getPublicDichVuList = async () => {
  const [rows] = await db.query(
    `SELECT
      DichVu_ID,
      TenDichVu,
      GiaHienTai
    FROM DanhMucDichVu
    ORDER BY TenDichVu ASC`,
  );

  return Array.isArray(rows) ? rows : [];
};

module.exports = {
  getPublicDichVuList,
};
