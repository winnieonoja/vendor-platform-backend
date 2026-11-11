import express from "express";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";

import swaggerSpec from "./config/swagger.js";
import notFound from "./middlewares/notFound.middleware.js";
import errorHandler from "./middlewares/error.middleware.js";
import siteSettingRoutes from "./routes/siteSetting.route.js";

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

// Handle routes that do not exist
app.use(notFound);

// Centralized error handler
app.use(errorHandler);

app.use("/api/site-settings", siteSettingRoutes);

export default app;