const db = require("../config/database");
const DatPhong = require("../models/datPhong.model");
const KhachHang = require("../models/khachHang.model");
const Phong = require("../models/phong.model");
const {
  normalizeDateTimeInput,
  ensureCheckoutAfterCheckin,
  calculateStayNights,
  calculateRoomCharge,
} = require("../utils/datetime");

const normalizeBookingRange = ({ ngayNhanPhong, ngayTraPhong }) => {
  const normalizedNgayNhanPhong = normalizeDateTimeInput(
    ngayNhanPhong,
    "Ngày nhận phòng",
  );
  const normalizedNgayTraPhong = normalizeDateTimeInput(
    ngayTraPhong,
    "Ngày trả phòng",
  );

  ensureCheckoutAfterCheckin(normalizedNgayNhanPhong, normalizedNgayTraPhong);

  return {
    normalizedNgayNhanPhong,
    normalizedNgayTraPhong,
  };
};

const getBookingPricingSummary = ({
  ngayNhanPhong,
  ngayTraPhong,
  giaMoiDem,
}) => {
  const soDemLuuTru = calculateStayNights(ngayNhanPhong, ngayTraPhong);
  const tongTienPhongDuKien = calculateRoomCharge(giaMoiDem, soDemLuuTru);

  return {
    soDemLuuTru,
    tongTienPhongDuKien,
  };
};

const enrichBookingPricing = (booking) => {
  if (!booking) {
    return booking;
  }

  if (
    booking.NgayNhanPhong === undefined ||
    booking.NgayTraPhong === undefined ||
    booking.GiaThucTeMoiDem === undefined ||
    booking.GiaThucTeMoiDem === null
  ) {
    return booking;
  }

  const { soDemLuuTru, tongTienPhongDuKien } = getBookingPricingSummary({
    ngayNhanPhong: booking.NgayNhanPhong,
    ngayTraPhong: booking.NgayTraPhong,
    giaMoiDem: booking.GiaThucTeMoiDem,
  });

  return {
    ...booking,
    SoDemLuuTru: soDemLuuTru,
    TongTienPhongDuKien: tongTienPhongDuKien,
  };
};

const normalizeLoaiPhongId = (loaiPhongId) => {
  if (loaiPhongId === null || loaiPhongId === undefined || loaiPhongId === "") {
    return null;
  }

  const normalized = Number(loaiPhongId);
  if (!Number.isInteger(normalized) || normalized <= 0) {
    throw new Error("LoaiPhong_ID không hợp lệ.");
  }

  return normalized;
};

const normalizeSoPhong = (soPhong) => {
  if (soPhong === null || soPhong === undefined) {
    return null;
  }

  if (typeof soPhong !== "string") {
    return String(soPhong);
  }

  const trimmed = soPhong.trim();
  return trimmed.length ? trimmed : null;
};

const resolveRoomForCreate = async ({
  connection,
  soPhong,
  loaiPhongId,
  ngayNhanPhong,
  ngayTraPhong,
}) => {
  if (soPhong) {
    const room = await Phong.getBySoPhongForUpdate(soPhong, connection);
    if (!room) {
      throw new Error("Phòng không tồn tại trong hệ thống.");
    }

    if (room.TrangThai !== "Trong") {
      throw new Error(
        `Phòng ${soPhong} đang ở trạng thái '${room.TrangThai}', không thể gán booking mới.`,
      );
    }

    if (loaiPhongId && Number(room.LoaiPhong_ID) !== loaiPhongId) {
      throw new Error("Số phòng không thuộc Loại phòng đã chọn.");
    }

    const hasOverlap = await DatPhong.hasOverlappingBooking(
      soPhong,
      ngayNhanPhong,
      ngayTraPhong,
      null,
      connection,
      true,
    );

    if (hasOverlap) {
      throw new Error(
        `Phòng ${soPhong} đã có booking giao thời gian. Vui lòng chọn phòng khác.`,
      );
    }

    return room;
  }

  if (!loaiPhongId) {
    throw new Error("Vui lòng truyền SoPhong hoặc LoaiPhong_ID để gán phòng.");
  }

  const selectedRoom = await DatPhong.findFirstAvailableRoomForUpdate(
    ngayNhanPhong,
    ngayTraPhong,
    loaiPhongId,
    connection,
  );

  if (!selectedRoom) {
    throw new Error("Hiện không còn phòng phù hợp trong khoảng thời gian này.");
  }

  return selectedRoom;
};

const getAllDatPhong = async () => {
  const list = await DatPhong.getAll();
  return list.map((item) => enrichBookingPricing(item));
};

const getDatPhongById = async (id) => {
  const datPhong = await DatPhong.getById(id);
  if (!datPhong) {
    throw new Error("Không tìm thấy thông tin đặt phòng.");
  }
  return enrichBookingPricing(datPhong);
};

const checkAvailableRooms = async (ngayNhan, ngayTra, loaiPhong_ID) => {
  const normalizedLoaiPhongId = normalizeLoaiPhongId(loaiPhong_ID);
  if (!normalizedLoaiPhongId) {
    throw new Error("Vui lòng chọn Loại phòng cần kiểm tra.");
  }

  const { normalizedNgayNhanPhong, normalizedNgayTraPhong } =
    normalizeBookingRange({
      ngayNhanPhong: ngayNhan,
      ngayTraPhong: ngayTra,
    });

  const availableRooms = await DatPhong.checkAvailability(
    normalizedNgayNhanPhong,
    normalizedNgayTraPhong,
    normalizedLoaiPhongId,
  );

  const soDemLuuTru = calculateStayNights(
    normalizedNgayNhanPhong,
    normalizedNgayTraPhong,
  );

  return availableRooms.map((room) => ({
    ...room,
    SoDemLuuTru: soDemLuuTru,
    TongTienPhongDuKien: calculateRoomCharge(room.GiaCoBan, soDemLuuTru),
  }));
};

const createDatPhong = async (data) => {
  const {
    KhachHang_ID,
    SoPhong,
    LoaiPhong_ID,
    NgayNhanPhong,
    NgayTraPhong,
    GiaThucTeMoiDem,
    TrangThai = "DaDat",
    SoNguoi = null,
    GhiChu = null,
    NguonDat = "NoiBo",
  } = data;

  const { normalizedNgayNhanPhong, normalizedNgayTraPhong } =
    normalizeBookingRange({
      ngayNhanPhong: NgayNhanPhong,
      ngayTraPhong: NgayTraPhong,
    });

  const normalizedLoaiPhongId = normalizeLoaiPhongId(LoaiPhong_ID);
  const normalizedSoPhong = normalizeSoPhong(SoPhong);

  const khachHang = await KhachHang.getById(KhachHang_ID);
  if (!khachHang) {
    throw new Error("Khách hàng không tồn tại trong hệ thống.");
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const selectedRoom = await resolveRoomForCreate({
      connection,
      soPhong: normalizedSoPhong,
      loaiPhongId: normalizedLoaiPhongId,
      ngayNhanPhong: normalizedNgayNhanPhong,
      ngayTraPhong: normalizedNgayTraPhong,
    });

    const result = await DatPhong.create(
      {
        KhachHang_ID,
        SoPhong: selectedRoom.SoPhong,
        NgayNhanPhong: normalizedNgayNhanPhong,
        NgayTraPhong: normalizedNgayTraPhong,
        GiaThucTeMoiDem,
        TrangThai,
        SoNguoi,
        GhiChu,
        NguonDat,
      },
      connection,
    );

    await connection.commit();
    const createdBooking = await DatPhong.getById(result.insertId);
    return enrichBookingPricing(createdBooking);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const updateDatPhong = async (id, data) => {
  const existing = await DatPhong.getById(id);
  if (!existing) {
    throw new Error("Không tìm thấy đơn đặt phòng.");
  }

  if (existing.TrangThai === "DaHuy") {
    throw new Error("Không thể thao tác trên đơn đặt phòng đã bị hủy.");
  }

  const KhachHang_ID = data.KhachHang_ID ?? existing.KhachHang_ID;
  const SoPhong = normalizeSoPhong(data.SoPhong ?? existing.SoPhong);
  const NgayNhanPhong = data.NgayNhanPhong ?? existing.NgayNhanPhong;
  const NgayTraPhong = data.NgayTraPhong ?? existing.NgayTraPhong;
  const GiaThucTeMoiDem = data.GiaThucTeMoiDem ?? existing.GiaThucTeMoiDem;
  const TrangThai = data.TrangThai ?? existing.TrangThai;
  const SoNguoi = data.SoNguoi ?? existing.SoNguoi ?? null;
  const GhiChu = data.GhiChu ?? existing.GhiChu ?? null;
  const NguonDat = data.NguonDat ?? existing.NguonDat ?? "NoiBo";
  const LoaiPhong_ID = normalizeLoaiPhongId(data.LoaiPhong_ID ?? null);

  const { normalizedNgayNhanPhong, normalizedNgayTraPhong } =
    normalizeBookingRange({
      ngayNhanPhong: NgayNhanPhong,
      ngayTraPhong: NgayTraPhong,
    });

  const khachHang = await KhachHang.getById(KhachHang_ID);
  if (!khachHang) {
    throw new Error("Khách hàng không tồn tại trong hệ thống.");
  }

  const phong = await Phong.getBySoPhong(SoPhong);
  if (!phong) {
    throw new Error("Phòng không tồn tại trong hệ thống.");
  }

  if (LoaiPhong_ID && Number(phong.LoaiPhong_ID) !== LoaiPhong_ID) {
    throw new Error("Số phòng không thuộc Loại phòng đã chọn.");
  }

  if (phong.TrangThai !== "Trong" && SoPhong !== existing.SoPhong) {
    throw new Error(
      `Phòng ${SoPhong} đang ở trạng thái '${phong.TrangThai}', không thể gán cho booking này.`,
    );
  }

  const hasOverlap = await DatPhong.hasOverlappingBooking(
    SoPhong,
    normalizedNgayNhanPhong,
    normalizedNgayTraPhong,
    id,
  );

  if (hasOverlap) {
    throw new Error(
      `Phòng ${SoPhong} đã có booking giao thời gian. Vui lòng chọn phòng khác.`,
    );
  }

  await DatPhong.update(id, {
    KhachHang_ID,
    SoPhong,
    NgayNhanPhong: normalizedNgayNhanPhong,
    NgayTraPhong: normalizedNgayTraPhong,
    GiaThucTeMoiDem,
    TrangThai,
    SoNguoi,
    GhiChu,
    NguonDat,
  });

  const updatedBooking = await DatPhong.getById(id);
  return enrichBookingPricing(updatedBooking);
};

const updateTrangThai = async (id, trangThaiMoi) => {
  const existing = await DatPhong.getById(id);
  if (!existing) {
    throw new Error("Không tìm thấy đơn đặt phòng.");
  }

  if (existing.TrangThai === "DaHuy" && trangThaiMoi !== "DaHuy") {
    throw new Error("Không thể thao tác trên đơn đặt phòng đã bị hủy.");
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      "SELECT DatPhong_ID, SoPhong, TrangThai FROM DatPhong WHERE DatPhong_ID = ? FOR UPDATE",
      [id],
    );

    const lockedBooking = rows[0];
    if (!lockedBooking) {
      throw new Error("Không tìm thấy đơn đặt phòng.");
    }

    if (trangThaiMoi === "DaNhanPhong") {
      if (lockedBooking.TrangThai !== "DaDat") {
        throw new Error("Chỉ có thể check-in từ trạng thái 'DaDat'.");
      }

      const room = await Phong.getBySoPhongForUpdate(
        lockedBooking.SoPhong,
        connection,
      );
      if (!room) {
        throw new Error("Phòng không tồn tại trong hệ thống.");
      }

      if (room.TrangThai !== "Trong") {
        throw new Error(
          `Phòng ${lockedBooking.SoPhong} không ở trạng thái 'Trong' để check-in.`,
        );
      }

      await DatPhong.updateStatus(id, "DaNhanPhong", connection);
      await Phong.updateStatus(lockedBooking.SoPhong, "DangO", connection);
    } else if (trangThaiMoi === "DaTraPhong") {
      if (lockedBooking.TrangThai !== "DaNhanPhong") {
        throw new Error("Chỉ có thể check-out từ trạng thái 'DaNhanPhong'.");
      }

      const room = await Phong.getBySoPhongForUpdate(
        lockedBooking.SoPhong,
        connection,
      );
      if (!room) {
        throw new Error("Phòng không tồn tại trong hệ thống.");
      }

      await DatPhong.updateStatus(id, "DaTraPhong", connection);
      await Phong.updateStatus(lockedBooking.SoPhong, "CanDon", connection);
    } else {
      await DatPhong.updateStatus(id, trangThaiMoi, connection);
    }

    await connection.commit();
    const updatedBooking = await DatPhong.getById(id);
    return enrichBookingPricing(updatedBooking);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = {
  getAllDatPhong,
  getDatPhongById,
  checkAvailableRooms,
  createDatPhong,
  updateDatPhong,
  updateTrangThai,
};
