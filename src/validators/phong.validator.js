const Joi = require("joi");

const phongSchema = Joi.object({
  SoPhong: Joi.string().trim().required().messages({
    "any.required": "Vui lòng nhập Số phòng.",
    "string.empty": "Số phòng không được để trống.",
  }),
  LoaiPhong_ID: Joi.number().integer().required().messages({
    "any.required": "Vui lòng chọn Loại phòng (ID).",
  }),
  TrangThai: Joi.string()
    .valid("Trong", "DangO", "CanDon", "BaoTri")
    .optional()
    .messages({
      "any.only":
        "Trạng thái phòng không hợp lệ (Trong, DangO, CanDon, BaoTri).",
    }),
});

const validatePhong = (req, res, next) => {
  const { error } = phongSchema.validate(req.body);
  if (error)
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  next();
};

module.exports = { validatePhong };
