import { sendError } from "../utils/response.util.js";

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode = error.statusCode || error.status || 500;

  console.error(error);

  const message =
    statusCode >= 500
      ? "Internal server error"
      : error.message || "Request failed";

  return sendError(res, statusCode, message);
};

export default errorHandler;