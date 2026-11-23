import jwt from "jsonwebtoken";
import Auth from "../models/auth.model.js";
import { sendError } from "../utils/response.util.js";

export const protect = async (req, res, next) => {
  try {
    // Get token from request headers
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError(
        res,
        401,
        "Access denied. Please log in."
      );
    }

    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find authentication record
    const auth = await Auth.findById(decoded.authId)
      .populate("user");

    if (!auth || !auth.user) {
      return sendError(
        res,
        401,
        "Invalid authentication account."
      );
    }

    if (!auth.isActive) {
      return sendError(
        res,
        403,
        "Your account is inactive."
      );
    }

    // Attach authenticated user information
    req.auth = auth;
    req.user = auth.user;
    req.userRole = auth.role;

    next();

  } catch (error) {
    console.error("Authentication middleware error:", error);

    return sendError(
      res,
      401,
      "Invalid or expired token."
    );
  }
};
