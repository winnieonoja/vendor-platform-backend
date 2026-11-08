import multer from "multer";
import { sendError } from "../utils/response.util.js";

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  // Handle Multer upload errors
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return sendError(res, 413, "File size exceeds the allowed limit");
    }

    return sendError(res, 400, error.message);
  }

  // Handle other application errors
  const statusCode = error.statusCode || error.status || 500;

  console.error(error);

  const message =
    statusCode >= 500
      ? "Internal server error"
      : error.message || "Request failed";

  return sendError(res, statusCode, message);
};

export default errorHandler;