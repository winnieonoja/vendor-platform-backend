import { sendError } from "../utils/response.util.js";

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // Check if user is authenticated
    if (!req.auth) {
      return sendError(
        res,
        401,
        "Please log in first."
      );
    }

    // Check if user's role is allowed
    if (!allowedRoles.includes(req.auth.role)) {
      return sendError(
        res,
        403,
        "Access denied. You do not have permission."
      );
    }

    next();
  };
};
