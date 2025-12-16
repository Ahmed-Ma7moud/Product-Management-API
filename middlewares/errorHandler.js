const appError = require("../utils/AppError");
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;

  if (err?.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    err = new appError(`Duplicate value for ${field}`, 409, "DUPLICATE_KEY", {
      field,
      value: err.keyValue[field],
    });
  }

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    error: {
      code: err.code || "INTERNAL_ERROR",
      details: err.details || null,
    },
  });
};

module.exports = errorHandler;
