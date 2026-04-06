const Joi = require("joi");

const khachHangSchema = Joi.object({
  HoTen: Joi.string().trim().required().messages({
    "any.required": "Vui lòng nhập Họ tên khách hàng.",
    "string.empty": "Họ tên không được để trống.",
  }),
  CCCD: Joi.string().trim().allow("", null).optional(), // Cho phép trống vì có khách dùng Hộ chiếu
  ThongTinLienHe: Joi.string().trim().required().messages({
    "any.required": "Vui lòng nhập Thông tin liên hệ (SĐT/Email).",
    "string.empty": "Thông tin liên hệ không được để trống.",
  }),
  Email: Joi.string().trim().email().allow("", null).optional().messages({
    "string.email": "Email không hợp lệ.",
  }),
  QuocTich: Joi.string().trim().allow("", null).optional(),
});

const validateKhachHang = (req, res, next) => {
  const { error } = khachHangSchema.validate(req.body);
  if (error)
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  next();
};

module.exports = { validateKhachHang };
