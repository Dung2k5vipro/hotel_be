const LoaiPhong = require("../models/loaiPhong.model");

const mapLoaiPhongListItem = (item) => ({
  LoaiPhong_ID: item.LoaiPhong_ID,
  TenLoaiPhong: item.TenLoaiPhong,
  GiaCoBan: item.GiaCoBan,
  SoNguoiToiDa: item.SoNguoiToiDa,
  MoTa: item.MoTa,
  HinhAnh: item.HinhAnh,
});

const getPublicLoaiPhongList = async () => {
  const list = await LoaiPhong.getAll();
  if (!Array.isArray(list)) {
    return [];
  }

  return list.map(mapLoaiPhongListItem);
};

const getPublicLoaiPhongById = async (id) => {
  const loaiPhong = await LoaiPhong.getById(id);
  if (!loaiPhong) {
    throw new Error("Không tìm thấy loại phòng.");
  }

  const galleryRows = await LoaiPhong.getGalleryByLoaiPhongId(id);

  return {
    ...mapLoaiPhongListItem(loaiPhong),
    galleryImages: Array.isArray(galleryRows)
      ? galleryRows.map((item) => item.ImageUrl)
      : [],
  };
};

module.exports = {
  getPublicLoaiPhongList,
  getPublicLoaiPhongById,
};
