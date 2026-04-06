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
    const ngayNhanPhong = normalizeDateTimeInput(
      value.ngayNhanPhong,
      "ngày nhận phòng",
    );
    const ngayTraPhong = normalizeDateTimeInput(
      value.ngayTraPhong,
      "ngày trả phòng",
    );

    ensureCheckoutAfterCheckin(ngayNhanPhong, ngayTraPhong);
    return value;
  } catch (error) {
    return helpers.message(error.message);
  }
};

const checkAvailabilitySchema = Joi.object({
  loaiPhongId: Joi.number().integer().min(1).required().messages({
    "any.required": "Vui lòng chọn loại phòng.",
    "number.base": "Loại phòng không hợp lệ.",
    "number.min": "Loại phòng không hợp lệ.",
  }),
  ngayNhanPhong: datetimeField("ngày nhận phòng"),
  ngayTraPhong: datetimeField("ngày trả phòng"),
  soNguoi: Joi.number().integer().min(1).optional().messages({
    "number.base": "Số người không hợp lệ.",
    "number.min": "Số người phải lớn hơn 0.",
  }),
}).custom(validateDateRange);

const requestBookingSchema = Joi.object({
  hoTen: Joi.string().trim().required().messages({
    "any.required": "Vui lòng nhập họ tên.",
    "string.empty": "Họ tên không được để trống.",
  }),
  thongTinLienHe: Joi.string().trim().required().messages({
    "any.required": "Vui lòng nhập thông tin liên hệ.",
    "string.empty": "Thông tin liên hệ không được để trống.",
  }),
  email: Joi.string().trim().email().required().messages({
    "any.required": "Vui lòng nhập email.",
    "string.email": "Email không hợp lệ.",
  }),
  cccd: Joi.string().trim().allow("", null).optional(),
  quocTich: Joi.string().trim().allow("", null).optional(),
  loaiPhongId: Joi.number().integer().min(1).required().messages({
    "any.required": "Vui lòng chọn loại phòng.",
    "number.base": "Loại phòng không hợp lệ.",
    "number.min": "Loại phòng không hợp lệ.",
  }),
  ngayNhanPhong: datetimeField("ngày nhận phòng"),
  ngayTraPhong: datetimeField("ngày trả phòng"),
  soNguoi: Joi.number().integer().min(1).required().messages({
    "any.required": "Vui lòng nhập số người.",
    "number.base": "Số người không hợp lệ.",
    "number.min": "Số người phải lớn hơn 0.",
  }),
  ghiChu: Joi.string().trim().allow("", null).optional(),
}).custom(validateDateRange);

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

const validateRequestBooking = (req, res, next) => {
  const { error } = requestBookingSchema.validate(req.body, {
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
  validateRequestBooking,
};
