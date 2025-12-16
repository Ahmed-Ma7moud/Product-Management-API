const AppError = require("../utils/AppError");

const validate = (schema, property) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (!error) {
      req.validatedQuery = value;
      return next();
    }

    // Extract all Joi error messages with field names
    const details = error.details.map((err) => ({
      field: err.path.join("."),
      message: err.message.replace(/"/g, ""),
    }));
    next(new AppError("Validation failed", 400, "VALIDATION_ERROR", details));
  };
};

module.exports = validate;
