const Joi = require("joi");

const suDungDichVuSchema = Joi.object({
  DatPhong_ID: Joi.number().integer().required().messages({
    "any.required": "Vui lòng cung cấp Mã đặt phòng (DatPhong_ID).",
  }),
  DichVu_ID: Joi.number().integer().required().messages({
    "any.required": "Vui lòng chọn Dịch vụ (DichVu_ID).",
  }),
  SoLuong: Joi.number().integer().min(1).required().messages({
    "any.required": "Vui lòng nhập số lượng.",
    "number.min": "Số lượng phải lớn hơn hoặc bằng 1.",
  }),
});

const validateSuDung = (req, res, next) => {
  const { error } = suDungDichVuSchema.validate(req.body);
  if (error) {
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  }
  next();
};

module.exports = { validateSuDung };
