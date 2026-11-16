import jwt from "jsonwebtoken";
import Auth from "../models/auth.model.js";

export const protect = async (req, res, next) => {
  try {
    // Get token from request headers
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Please log in.",
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find authentication record
    const auth = await Auth.findById(decoded.authId)
      .populate("user");

    if (!auth || !auth.user) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication account.",
      });
    }

    if (!auth.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    // Attach authenticated user information
  req.auth = auth;
  req.user = auth.user;
  req.userRole = auth.role;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};
