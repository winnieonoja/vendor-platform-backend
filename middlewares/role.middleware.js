export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // Check if user is authenticated
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Please log in first.",
      });
    }

    // Check if user's role is allowed
    if (!allowedRoles.includes(req.auth.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You do not have permission.",
      });
    }

    next();
  };
};
