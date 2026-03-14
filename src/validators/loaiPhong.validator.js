const Joi = require("joi");

const loaiPhongSchema = Joi.object({
  TenLoaiPhong: Joi.string().trim().required().messages({
    "any.required": "Vui lòng nhập Tên loại phòng.",
    "string.empty": "Tên loại phòng không được để trống.",
  }),
  GiaCoBan: Joi.number().min(0).required().messages({
    "any.required": "Vui lòng nhập Giá cơ bản.",
    "number.min": "Giá cơ bản không được là số âm.",
    "number.base": "Giá cơ bản phải là một số.",
  }),
  SoNguoiToiDa: Joi.number().integer().min(1).optional(),
});

const validateLoaiPhong = (req, res, next) => {
  const { error } = loaiPhongSchema.validate(req.body);
  if (error)
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  next();
};

module.exports = { validateLoaiPhong };
