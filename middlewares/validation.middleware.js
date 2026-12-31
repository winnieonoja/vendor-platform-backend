import { validationResult } from "express-validator";
import { sendError } from "../utils/response.util.js";

export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return sendError(
      res,
      400,
      "Validation failed",
      errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      }))
    );
  }

  next();
};