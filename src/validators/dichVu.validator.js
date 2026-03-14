const Joi = require("joi");

const dichVuSchema = Joi.object({
  TenDichVu: Joi.string().trim().required().messages({
    "any.required": "Vui lòng nhập Tên dịch vụ.",
    "string.empty": "Tên dịch vụ không được để trống.",
  }),
  GiaHienTai: Joi.number().min(0).required().messages({
    "any.required": "Vui lòng nhập Giá dịch vụ.",
    "number.min": "Giá dịch vụ không được là số âm.",
    "number.base": "Giá dịch vụ phải là một số.",
  }),
});

const validateDichVu = (req, res, next) => {
  const { error } = dichVuSchema.validate(req.body);
  if (error) {
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  }
  next();
};

module.exports = {
  validateDichVu,
};
