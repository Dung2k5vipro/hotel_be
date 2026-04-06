const Joi = require("joi");

const galleryImagesSchema = Joi.array()
  .items(
    Joi.string().trim().min(1).max(255).messages({
      "string.base": "Mỗi ảnh gallery phải là chuỗi URL.",
      "string.empty": "URL ảnh gallery không được để trống.",
      "string.max": "URL ảnh gallery không được vượt quá 255 ký tự.",
    }),
  )
  .optional();

const createLoaiPhongSchema = Joi.object({
  TenLoaiPhong: Joi.string().trim().required().messages({
    "any.required": "Vui lòng nhập Tên loại phòng.",
    "string.empty": "Tên loại phòng không được để trống.",
  }),
  GiaCoBan: Joi.number().min(0).required().messages({
    "any.required": "Vui lòng nhập Giá cơ bản.",
    "number.min": "Giá cơ bản không được là số âm.",
    "number.base": "Giá cơ bản phải là một số.",
  }),
  SoNguoiToiDa: Joi.number().integer().min(1).optional().messages({
    "number.base": "Số người tối đa phải là một số.",
    "number.min": "Số người tối đa phải lớn hơn 0.",
  }),
  MoTa: Joi.string().trim().allow("", null).optional(),
  HinhAnh: Joi.string().trim().allow("", null).optional(),
  galleryImages: galleryImagesSchema,
});

const updateLoaiPhongSchema = Joi.object({
  TenLoaiPhong: Joi.string().trim().optional().messages({
    "string.empty": "Tên loại phòng không được để trống.",
  }),
  GiaCoBan: Joi.number().min(0).optional().messages({
    "number.min": "Giá cơ bản không được là số âm.",
    "number.base": "Giá cơ bản phải là một số.",
  }),
  SoNguoiToiDa: Joi.number().integer().min(1).optional().messages({
    "number.base": "Số người tối đa phải là một số.",
    "number.min": "Số người tối đa phải lớn hơn 0.",
  }),
  MoTa: Joi.string().trim().allow("", null).optional(),
  HinhAnh: Joi.string().trim().allow("", null).optional(),
  galleryImages: galleryImagesSchema,
})
  .or(
    "TenLoaiPhong",
    "GiaCoBan",
    "SoNguoiToiDa",
    "MoTa",
    "HinhAnh",
    "galleryImages",
  )
  .messages({
    "object.missing":
      "Vui lòng cung cấp ít nhất một trường để cập nhật loại phòng.",
  });

const validateLoaiPhongCreate = (req, res, next) => {
  const { error } = createLoaiPhongSchema.validate(req.body, {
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

const validateLoaiPhongUpdate = (req, res, next) => {
  const { error } = updateLoaiPhongSchema.validate(req.body, {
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
  validateLoaiPhongCreate,
  validateLoaiPhongUpdate,
};
