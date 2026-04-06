const db = require("../config/database");
const DatPhong = require("../models/datPhong.model");
const KhachHang = require("../models/khachHang.model");
const LoaiPhong = require("../models/loaiPhong.model");
const {
  normalizeDateTimeInput,
  ensureCheckoutAfterCheckin,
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

const getRoomTypeSummary = (loaiPhong) => ({
  LoaiPhong_ID: loaiPhong.LoaiPhong_ID,
  TenLoaiPhong: loaiPhong.TenLoaiPhong,
  GiaCoBan: loaiPhong.GiaCoBan,
  SoNguoiToiDa: loaiPhong.SoNguoiToiDa,
});

const checkAvailability = async ({
  loaiPhongId,
  ngayNhanPhong,
  ngayTraPhong,
  soNguoi = null,
}) => {
  const loaiPhong = await LoaiPhong.getById(loaiPhongId);
  if (!loaiPhong) {
    throw new Error("Loại phòng không tồn tại.");
  }

  const { normalizedNgayNhanPhong, normalizedNgayTraPhong } =
    normalizeBookingRange({
      ngayNhanPhong,
      ngayTraPhong,
    });

  const roomTypeSummary = getRoomTypeSummary(loaiPhong);

  if (
    soNguoi !== null &&
    soNguoi !== undefined &&
    Number.isInteger(loaiPhong.SoNguoiToiDa) &&
    soNguoi > loaiPhong.SoNguoiToiDa
  ) {
    return {
      available: false,
      availableCount: 0,
      message: "Số người vượt quá sức chứa tối đa của loại phòng này.",
      roomTypeSummary,
    };
  }

  const availableRooms = await DatPhong.checkAvailability(
    normalizedNgayNhanPhong,
    normalizedNgayTraPhong,
    loaiPhongId,
  );

  const availableCount = availableRooms.length;
  if (availableCount === 0) {
    return {
      available: false,
      availableCount,
      message: "Không còn phòng trống trong khoảng thời gian này.",
      roomTypeSummary,
    };
  }

  return {
    available: true,
    availableCount,
    message: "Có phòng trống trong khoảng thời gian này.",
    roomTypeSummary,
  };
};

const findExistingKhachHang = async ({ cccd, email, thongTinLienHe }) => {
  if (cccd) {
    const byCccd = await KhachHang.getByCCCD(cccd);
    if (byCccd) {
      return byCccd;
    }
  }

  if (email) {
    const byEmail = await KhachHang.getByEmail(email);
    if (byEmail) {
      return byEmail;
    }
  }

  if (thongTinLienHe) {
    const byThongTinLienHe = await KhachHang.getByThongTinLienHe(
      thongTinLienHe,
    );
    if (byThongTinLienHe) {
      return byThongTinLienHe;
    }
  }

  return null;
};

const createPublicRequest = async (payload) => {
  const {
    hoTen,
    thongTinLienHe,
    email,
    cccd,
    quocTich,
    loaiPhongId,
    ngayNhanPhong,
    ngayTraPhong,
    soNguoi,
    ghiChu,
  } = payload;

  const { normalizedNgayNhanPhong, normalizedNgayTraPhong } =
    normalizeBookingRange({
      ngayNhanPhong,
      ngayTraPhong,
    });

  const loaiPhong = await LoaiPhong.getById(loaiPhongId);
  if (!loaiPhong) {
    throw new Error("Loại phòng không tồn tại.");
  }

  if (
    Number.isInteger(loaiPhong.SoNguoiToiDa) &&
    soNguoi > loaiPhong.SoNguoiToiDa
  ) {
    throw new Error("Số người vượt quá sức chứa tối đa của loại phòng này.");
  }

  const khachHang = await findExistingKhachHang({
    cccd,
    email,
    thongTinLienHe,
  });

  let khachHangId = khachHang ? khachHang.KhachHang_ID : null;
  if (!khachHangId) {
    const createResult = await KhachHang.createPublic({
      HoTen: hoTen,
      CCCD: cccd || null,
      ThongTinLienHe: thongTinLienHe,
      QuocTich: quocTich || null,
      Email: email || null,
    });
    khachHangId = createResult.insertId;
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const selectedRoom = await DatPhong.findFirstAvailableRoomForUpdate(
      normalizedNgayNhanPhong,
      normalizedNgayTraPhong,
      loaiPhongId,
      connection,
    );

    if (!selectedRoom) {
      throw new Error("Hiện không còn phòng trống phù hợp trong thời gian này.");
    }

    const result = await DatPhong.createPublic(
      {
        KhachHang_ID: khachHangId,
        SoPhong: selectedRoom.SoPhong,
        NgayNhanPhong: normalizedNgayNhanPhong,
        NgayTraPhong: normalizedNgayTraPhong,
        GiaThucTeMoiDem: loaiPhong.GiaCoBan,
        TrangThai: "DaDat",
        SoNguoi: soNguoi,
        GhiChu: ghiChu || null,
        NguonDat: "PublicWeb",
      },
      connection,
    );

    await connection.commit();

    return {
      datPhongId: result.insertId,
      khachHangId,
      soPhong: selectedRoom.SoPhong,
      loaiPhongId,
      ngayNhanPhong: normalizedNgayNhanPhong,
      ngayTraPhong: normalizedNgayTraPhong,
      soNguoi,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = {
  checkAvailability,
  createPublicRequest,
};
