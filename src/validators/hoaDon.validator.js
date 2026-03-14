const Joi = require("joi");

const generateHoaDonSchema = Joi.object({
  DatPhong_ID: Joi.number().integer().required().messages({
    "any.required": "Vui lòng cung cấp Mã đặt phòng để tạo hóa đơn.",
  }),
});

const validateGenerate = (req, res, next) => {
  // Chúng ta sẽ validate ID từ params thay vì body
  const { error } = generateHoaDonSchema.validate({
    DatPhong_ID: req.params.datPhongId,
  });
  if (error) {
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  }
  next();
};

module.exports = { validateGenerate };
