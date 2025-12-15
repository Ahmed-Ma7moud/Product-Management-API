const joi = require("joi");

const base = {
  sku: joi
    .string()
    .trim()
    .min(3)
    .max(50)
    .pattern(/^[a-zA-Z0-9_\-]+$/)
    .messages({
      "string.pattern.base":
        "SKU must contain only alphanumeric characters, hyphens, or underscores",
      "string.min": "SKU must be at least 3 characters long",
      "string.max": "SKU must be no more than 50 characters long",
    }),
  name: joi.string().trim().min(3).max(200).messages({
    "string.min": "Name must be at least 3 characters long",
    "string.max": "Name must be no more than 200 characters long",
  }),
  description: joi.string().trim().max(1000).allow("").messages({
    "string.max": "Description must be no more than 1000 characters long",
  }),
  category: joi.string().trim().min(2).max(100).messages({
    "string.min": "Category must be at least 2 characters long",
    "string.max": "Category must be no more than 100 characters long",
  }),
  type: joi
    .string()
    .valid("public", "private")
    .default("public")
    .messages({ "any.only": "Type must be either public or private" }),
  price: joi.number().positive().precision(2).messages({
    "number.base": "Price must be a number",
    "number.positive": "Price must be greater than 0",
  }),
  discountPrice: joi
    .number()
    .positive()
    .precision(2)
    .less(joi.ref("price"))
    .messages({
      "number.base": "Discount Price must be a number",
      "number.positive": "Discount Price must be greater than 0",
      "number.less": "Discount Price must be less than regular price",
    }),
  quantity: joi.number().integer().min(0).messages({
    "number.base": "Quantity must be a number",
    "number.integer": "Quantity must be a whole number",
    "number.min": "Quantity cannot be negative",
  }),
};

// enforce required fields for creation
const createSchema = joi.object({
  ...base,
  sku: base.sku.required(),
  name: base.name.required(),
  category: base.category.required(),
  price: base.price.required(),
  quantity: base.quantity.required(),
});

const updateSchema = joi.object({
  ...base,
});
const validateProduct = (data, opts = {}) =>
  createSchema.validate(data, {
    abortEarly: false, // validate all fields
    stripUnknown: true, // remove any unknown fields
    ...opts,
  });

const validateProductUpdate = (data, opts = {}) =>
  updateSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
    ...opts,
  });

module.exports = { validateProduct, validateProductUpdate };
