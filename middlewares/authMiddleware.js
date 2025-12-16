const AppError = require("../utils/AppError");

exports.authorize = (...allowedRoles) => {
  return (req, res, next) => {
    const userRole = req.get("X-User-Role");

    if (!userRole) {
      return next(
        new AppError(
          "Authentication required",
          401,
          "UNAUTHORIZED",
          "X-User-Role header is missing or invalid"
        )
      );
    }

    if (!allowedRoles.includes(userRole)) {
      return next(
        new AppError(
          "You do not have permission to perform this action",
          403,
          "FORBIDDEN",
          "Admin role required for this operation"
        )
      );
    }

    req.userRole = userRole;
    next();
  };
};
