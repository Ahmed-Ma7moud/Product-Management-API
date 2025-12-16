const joi = require("joi");

const paginationSchema = joi.object({
  page: joi.number().integer().min(1).max(100000).default(1).messages({
    "number.base": "Page must be a number",
    "number.integer": "Page must be a whole number",
    "number.min": "Page must be at least 1",
    "number.max": "Page must be no more than 100,000",
  }),
  limit: joi.number().integer().min(1).max(100).default(10).messages({
    "number.base": "Limit must be a number",
    "number.integer": "Limit must be a whole number",
    "number.min": "Limit must be at least 1",
    "number.max": "Limit must be no more than 100",
  }),
    category: joi.string().trim().min(2).max(100).messages({
      "string.min": "Category must be at least 2 characters long",
      "string.max": "Category must be no more than 100 characters long",
    }),
    type: joi.string().valid("public", "private").messages({
      "any.only": "Type must be either public or private",
    }),
    search: joi.string().trim().min(3).max(200).messages({
      "string.min": "Search query must be at least 3 characters long",
      "string.max": "Search query must be no more than 200 characters long",
    }),
    sort: joi.string().valid("price", "name", "quantity", "createdAt").default("createdAt").messages({
      "any.only": "Sort must be one of price, name, quantity, or createdAt",
    }),
    order: joi.string().valid("asc", "desc").default("asc").messages({
      "any.only": "Order must be either asc or desc",
    }),
    minPrice: joi.number().min(0).max(10000000).messages({
      "number.base": "Min Price must be a number",
      "number.min": "Min Price cannot be negative",
      "number.max": "Min Price must be no more than 10,000,000",
    }),
    maxPrice: joi.number().min(0).max(10000000).messages({
      "number.base": "Max Price must be a number",
      "number.min": "Max Price cannot be negative",
      "number.max": "Max Price must be no more than 10,000,000",
    }),
});

module.exports = paginationSchema;