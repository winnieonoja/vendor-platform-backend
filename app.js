import express from "express";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";

import swaggerSpec from "./config/swagger.js";
import notFound from "./middlewares/notFound.middleware.js";
import errorHandler from "./middlewares/error.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import vendorRoutes from "./routes/vendor.routes.js";
import categoryRoutes from "./routes/category.routes.js";
// import { protect } from "./middlewares/auth.middleware.js";

const app = express();

// Swagger API documentation
app.use(
  "/api-docs",
  helmet({ contentSecurityPolicy: false }),
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

// Security middleware
app.use(helmet());

// Enable CORS
app.use(cors());

// Parse incoming JSON requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
/**
 * @openapi
 * /api/health:
 *   get:
 *     summary: Check if the API is running
 *     tags:
 *       - Health
 *     responses:
 *       200:
 *         description: API is running successfully
 */

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Social Commerce API is running",
  });
});

// Authentication routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/customer", customerRoutes);
app.use("/api/v1/vendor", vendorRoutes);
app.use("/api/v1/category", categoryRoutes)

// Handle routes that do not exist
app.use(notFound);

// Centralized error handler
app.use(errorHandler);

export default app;