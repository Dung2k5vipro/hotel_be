const Joi = require("joi");

// 1. Schema kiểm tra dữ liệu khi KIỂM TRA PHÒNG TRỐNG
const checkAvailabilitySchema = Joi.object({
  ngayNhanPhong: Joi.date().iso().required().messages({
    "any.required": "Vui lòng cung cấp Ngày nhận phòng.",
    "date.format": "Ngày nhận phòng phải đúng định dạng (VD: YYYY-MM-DD).",
  }),
  // Joi.ref('ngayNhanPhong') bắt buộc ngày trả phải LỚN HƠN ngày nhận
  ngayTraPhong: Joi.date()
    .iso()
    .greater(Joi.ref("ngayNhanPhong"))
    .required()
    .messages({
      "any.required": "Vui lòng cung cấp Ngày trả phòng.",
      "date.greater":
        "Ngày trả phòng bắt buộc phải diễn ra SAU Ngày nhận phòng.",
      "date.format": "Ngày trả phòng phải đúng định dạng.",
    }),
  loaiPhong_ID: Joi.number().integer().optional(),
});

// 2. Schema kiểm tra dữ liệu khi TẠO ĐẶT PHÒNG
const createDatPhongSchema = Joi.object({
  KhachHang_ID: Joi.number().integer().required().messages({
    "any.required": "Thiếu ID Khách hàng.",
  }),
  SoPhong: Joi.string().required().messages({
    "any.required": "Thiếu Số phòng.",
  }),
  NgayNhanPhong: Joi.date().iso().required().messages({
    "any.required": "Vui lòng chọn Ngày nhận phòng.",
  }),
  NgayTraPhong: Joi.date()
    .iso()
    .greater(Joi.ref("NgayNhanPhong"))
    .required()
    .messages({
      "any.required": "Vui lòng chọn Ngày trả phòng.",
      "date.greater": "Ngày trả phòng phải lớn hơn Ngày nhận phòng.",
    }),
  GiaThucTeMoiDem: Joi.number().min(0).required().messages({
    "any.required": "Vui lòng nhập Giá thực tế.",
    "number.min": "Giá không được là số âm.",
  }),
  TrangThai: Joi.string()
    .valid("DaDat", "DaNhanPhong", "DaTraPhong", "DaHuy")
    .optional(),
});

// 3. Schema kiểm tra khi CẬP NHẬT TRẠNG THÁI
const updateStatusSchema = Joi.object({
  TrangThai: Joi.string()
    .valid("DaDat", "DaNhanPhong", "DaTraPhong", "DaHuy")
    .required()
    .messages({
      "any.required": "Vui lòng truyền lên Trạng thái mới.",
      "any.only":
        "Trạng thái không hợp lệ (Chỉ nhận: DaDat, DaNhanPhong, DaTraPhong, DaHuy).",
    }),
});

// ==========================================
// CÁC HÀM MIDDLEWARE ĐỂ GẮN VÀO ROUTER
// ==========================================

const validateCheckAvailability = (req, res, next) => {
  const { error } = checkAvailabilitySchema.validate(req.body);
  if (error)
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  next(); // Nếu dữ liệu chuẩn, cho phép đi tiếp vào Controller
};

const validateCreate = (req, res, next) => {
  const { error } = createDatPhongSchema.validate(req.body);
  if (error)
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  next();
};

const validateUpdateStatus = (req, res, next) => {
  const { error } = updateStatusSchema.validate(req.body);
  if (error)
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  next();
};

module.exports = {
  validateCheckAvailability,
  validateCreate,
  validateUpdateStatus,
};
