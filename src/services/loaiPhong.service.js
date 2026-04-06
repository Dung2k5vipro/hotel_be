const db = require("../config/database");
const LoaiPhong = require("../models/loaiPhong.model");

const normalizeGalleryImages = (galleryImages) => {
  if (!Array.isArray(galleryImages)) {
    return [];
  }

  return galleryImages
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item.length > 0);
};

const appendGalleryToLoaiPhongList = async (loaiPhongList, executor = null) => {
  if (!Array.isArray(loaiPhongList) || loaiPhongList.length === 0) {
    return [];
  }

  const loaiPhongIds = loaiPhongList.map((item) => item.LoaiPhong_ID);
  const galleryRows = await LoaiPhong.getGalleryByLoaiPhongIds(
    loaiPhongIds,
    executor,
  );

  const galleryMap = new Map();
  for (const row of galleryRows) {
    if (!galleryMap.has(row.LoaiPhong_ID)) {
      galleryMap.set(row.LoaiPhong_ID, []);
    }

    galleryMap.get(row.LoaiPhong_ID).push(row.ImageUrl);
  }

  return loaiPhongList.map((item) => ({
    ...item,
    galleryImages: galleryMap.get(item.LoaiPhong_ID) || [],
  }));
};

const getAllLoaiPhong = async () => {
  const list = await LoaiPhong.getAll();
  return appendGalleryToLoaiPhongList(list);
};

const getLoaiPhongById = async (id, executor = null) => {
  const loaiPhong = await LoaiPhong.getById(id, executor);
  if (!loaiPhong) {
    throw new Error("Không tìm thấy loại phòng với ID này.");
  }

  const galleryRows = await LoaiPhong.getGalleryByLoaiPhongId(id, executor);
  return {
    ...loaiPhong,
    galleryImages: galleryRows.map((item) => item.ImageUrl),
  };
};

const createLoaiPhong = async (data) => {
  if (!data.TenLoaiPhong || data.GiaCoBan === undefined || data.GiaCoBan === null) {
    throw new Error("Tên loại phòng và Giá cơ bản là bắt buộc.");
  }

  if (Number(data.GiaCoBan) < 0) {
    throw new Error("Giá cơ bản không được là số âm.");
  }

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const createPayload = {
      TenLoaiPhong: data.TenLoaiPhong,
      GiaCoBan: data.GiaCoBan,
      SoNguoiToiDa: data.SoNguoiToiDa,
      MoTa: Object.prototype.hasOwnProperty.call(data, "MoTa")
        ? data.MoTa
        : null,
      HinhAnh: Object.prototype.hasOwnProperty.call(data, "HinhAnh")
        ? data.HinhAnh
        : null,
    };

    const result = await LoaiPhong.create(createPayload, connection);
    const loaiPhongId = result.insertId;

    const galleryImages = normalizeGalleryImages(data.galleryImages);
    if (galleryImages.length > 0) {
      await LoaiPhong.insertGalleryImages(loaiPhongId, galleryImages, connection);
    }

    await connection.commit();
    return getLoaiPhongById(loaiPhongId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const updateLoaiPhong = async (id, data) => {
  const existing = await LoaiPhong.getById(id);
  if (!existing) {
    throw new Error("Không tìm thấy loại phòng để cập nhật.");
  }

  const giaCoBanMoi = data.GiaCoBan ?? existing.GiaCoBan;
  if (Number(giaCoBanMoi) < 0) {
    throw new Error("Giá cơ bản không được là số âm.");
  }

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const updatePayload = {
      TenLoaiPhong: data.TenLoaiPhong ?? existing.TenLoaiPhong,
      GiaCoBan: giaCoBanMoi,
      SoNguoiToiDa: data.SoNguoiToiDa ?? existing.SoNguoiToiDa,
      MoTa: Object.prototype.hasOwnProperty.call(data, "MoTa")
        ? data.MoTa
        : existing.MoTa,
      HinhAnh: Object.prototype.hasOwnProperty.call(data, "HinhAnh")
        ? data.HinhAnh
        : existing.HinhAnh,
    };

    await LoaiPhong.update(id, updatePayload, connection);

    if (Object.prototype.hasOwnProperty.call(data, "galleryImages")) {
      const galleryImages = normalizeGalleryImages(data.galleryImages);
      await LoaiPhong.deleteGalleryByLoaiPhongId(id, connection);
      if (galleryImages.length > 0) {
        await LoaiPhong.insertGalleryImages(id, galleryImages, connection);
      }
    }

    await connection.commit();
    return getLoaiPhongById(id);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const deleteLoaiPhong = async (id) => {
  const existing = await LoaiPhong.getById(id);
  if (!existing) {
    throw new Error("Không tìm thấy loại phòng để xóa.");
  }

  return LoaiPhong.delete(id);
};

module.exports = {
  getAllLoaiPhong,
  getLoaiPhongById,
  createLoaiPhong,
  updateLoaiPhong,
  deleteLoaiPhong,
};
