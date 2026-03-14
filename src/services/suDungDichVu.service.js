const SuDungDichVu = require("../models/suDungDichVu.model");
const DichVu = require("../models/dichVu.model");
const DatPhong = require("../models/datPhong.model");

const getAllSuDungDichVu = async () => {
  return await SuDungDichVu.getAll();
};

const getDichVuByDatPhong = async (datPhong_ID) => {
  return await SuDungDichVu.getByDatPhongId(datPhong_ID);
};

const createSuDungDichVu = async (data) => {
  const { DatPhong_ID, DichVu_ID, SoLuong } = data;

  // 1. Kiểm tra Đơn đặt phòng có tồn tại và đang hoạt động không?
  const datPhong = await DatPhong.getById(DatPhong_ID);
  if (!datPhong) throw new Error("Đơn đặt phòng không tồn tại.");
  if (datPhong.TrangThai === "DaHuy" || datPhong.TrangThai === "DaTraPhong") {
    throw new Error(
      "Không thể thêm dịch vụ. Đơn đặt phòng này đã hoàn tất hoặc bị hủy.",
    );
  }

  // 2. Kiểm tra Dịch vụ có trong Menu không và LẤY GIÁ HIỆN TẠI
  const dichVu = await DichVu.getById(DichVu_ID);
  if (!dichVu) throw new Error("Dịch vụ này không tồn tại trong danh mục.");

  // 3. Tự động gán giá tại thời điểm hiện tại vào data để lưu xuống DB
  const dataToSave = {
    DatPhong_ID,
    DichVu_ID,
    SoLuong,
    GiaTaiThoiDiem: dichVu.GiaHienTai, // Đóng băng giá trị tại đây
  };

  return await SuDungDichVu.create(dataToSave);
};

const deleteSuDungDichVu = async (id) => {
  // Lễ tân chỉ được xóa nếu nhập nhầm, và không được xóa nếu hóa đơn đã thanh toán.
  // /sẽ chặn chi tiết hơn ở phần Hóa Đơn.
  return await SuDungDichVu.delete(id);
};

module.exports = {
  getAllSuDungDichVu,
  getDichVuByDatPhong,
  createSuDungDichVu,
  deleteSuDungDichVu,
};
