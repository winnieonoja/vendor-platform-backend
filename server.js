
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 6500;

const startServer = async () => {
  try {
    await connectDB();

    console.log("Database connected successfully");

    console.log(
      "JWT_SECRET loaded:",
      Boolean(process.env.JWT_SECRET)
    );

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Error starting server:", error.message);
    process.exit(1);
  }
};

startServer();
