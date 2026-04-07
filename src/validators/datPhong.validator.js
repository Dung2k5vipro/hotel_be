const Joi = require("joi");
const {
  DATETIME_INPUT_REGEX,
  normalizeDateTimeInput,
  ensureCheckoutAfterCheckin,
} = require("../utils/datetime");

const datetimeField = (fieldName) =>
  Joi.string().trim().pattern(DATETIME_INPUT_REGEX).required().messages({
    "any.required": `Vui lòng cung cấp ${fieldName}.`,
    "string.empty": `${fieldName} không được để trống.`,
    "string.pattern.base": `${fieldName} phải có đủ ngày và giờ theo định dạng YYYY-MM-DDTHH:mm:ss.`,
  });

const validateDateRange = (value, helpers) => {
  try {
    const ngayNhanPhongInput = value.NgayNhanPhong ?? value.ngayNhanPhong;
    const ngayTraPhongInput = value.NgayTraPhong ?? value.ngayTraPhong;

    const ngayNhanPhong = normalizeDateTimeInput(
      ngayNhanPhongInput,
      "Ngày nhận phòng",
    );
    const ngayTraPhong = normalizeDateTimeInput(
      ngayTraPhongInput,
      "Ngày trả phòng",
    );
    ensureCheckoutAfterCheckin(ngayNhanPhong, ngayTraPhong);
    return value;
  } catch (error) {
    return helpers.message(error.message);
  }
};

const checkAvailabilitySchema = Joi.object({
  ngayNhanPhong: datetimeField("Ngày nhận phòng"),
  ngayTraPhong: datetimeField("Ngày trả phòng"),
  loaiPhong_ID: Joi.number().integer().min(1).required().messages({
    "any.required": "Vui lòng chọn Loại phòng.",
    "number.base": "LoaiPhong_ID không hợp lệ.",
    "number.min": "LoaiPhong_ID không hợp lệ.",
  }),
}).custom(validateDateRange);

const createDatPhongSchema = Joi.object({
  KhachHang_ID: Joi.number().integer().required().messages({
    "any.required": "Thiếu ID Khách hàng.",
    "number.base": "KhachHang_ID không hợp lệ.",
  }),
  SoPhong: Joi.string().trim().optional().messages({
    "string.empty": "Số phòng không được để trống.",
  }),
  LoaiPhong_ID: Joi.number().integer().min(1).optional().messages({
    "number.base": "LoaiPhong_ID không hợp lệ.",
    "number.min": "LoaiPhong_ID không hợp lệ.",
  }),
  NgayNhanPhong: datetimeField("Ngày nhận phòng"),
  NgayTraPhong: datetimeField("Ngày trả phòng"),
  GiaThucTeMoiDem: Joi.number().min(0).required().messages({
    "any.required": "Vui lòng nhập Giá thực tế mỗi đêm.",
    "number.min": "Giá không được là số âm.",
    "number.base": "Giá thực tế mỗi đêm không hợp lệ.",
  }),
  TrangThai: Joi.string()
    .valid("DaDat", "DaNhanPhong", "DaTraPhong", "DaHuy")
    .optional(),
  SoNguoi: Joi.number().integer().min(1).optional().messages({
    "number.min": "Số người phải lớn hơn 0.",
    "number.base": "Số người không hợp lệ.",
  }),
  GhiChu: Joi.string().trim().allow("", null).optional(),
  NguonDat: Joi.string().valid("NoiBo", "PublicWeb").optional().messages({
    "any.only": "Nguồn đặt chỉ nhận 'NoiBo' hoặc 'PublicWeb'.",
  }),
})
  .or("SoPhong", "LoaiPhong_ID")
  .custom(validateDateRange)
  .messages({
    "object.missing": "Cần truyền SoPhong hoặc LoaiPhong_ID để gán phòng.",
  });

const updateStatusSchema = Joi.object({
  TrangThai: Joi.string()
    .valid("DaDat", "DaNhanPhong", "DaTraPhong", "DaHuy")
    .required()
    .messages({
      "any.required": "Vui lòng truyền trạng thái mới.",
      "any.only":
        "Trạng thái không hợp lệ (chỉ nhận: DaDat, DaNhanPhong, DaTraPhong, DaHuy).",
    }),
});

const validateCheckAvailability = (req, res, next) => {
  const { error } = checkAvailabilitySchema.validate(req.body, {
    abortEarly: true,
    convert: false,
  });

  if (error) {
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  }

  return next();
};

const validateCreate = (req, res, next) => {
  const { error } = createDatPhongSchema.validate(req.body, {
    abortEarly: true,
    convert: false,
  });

  if (error) {
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  }

  return next();
};

const validateUpdateStatus = (req, res, next) => {
  const { error } = updateStatusSchema.validate(req.body, {
    abortEarly: true,
    convert: false,
  });

  if (error) {
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  }

  return next();
};

module.exports = {
  validateCheckAvailability,
  validateCreate,
  validateUpdateStatus,
};
