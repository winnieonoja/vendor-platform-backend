import jwt from "jsonwebtoken";
import Auth from "../models/auth.model.js";
import { sendError } from "../utils/response.util.js";
import Customer from "../models/customer.model.js";
import Vendor from "../models/vendor.model.js";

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

    if (!auth) {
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

    let profile = null;
    if (auth.role === "customer") {
      profile = await Customer.findOne({ auth: auth._id });
    } else if (auth.role === "vendor") {
      profile = await Vendor.findOne({ auth: auth._id });
    }

    if (
      (auth.role === "customer" || auth.role === "vendor") &&
      !profile
    ) {
      return sendError(res, 403, "Profile not found");
    }

    if (auth.role === "customer") {
      req.customer = profile;
    } else if (auth.role === "vendor") {
      req.vendor = profile;
    }

    // Attach authenticated user information
    req.auth = auth;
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
