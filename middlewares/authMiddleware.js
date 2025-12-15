exports.authorize = (...roles) => {
  return (req, res, next) => {
    const userRole = req.get("X-User-Role");
    if (!roles.includes(userRole)) {
      if (userRole === "user") {
        return res.status(403).json({ error: "forbidden" });
      }
      return res.status(401).json({ error: "Unauthorized: Invalid user role" });
    }
    req.userRole = userRole;
    next();
  };
};
