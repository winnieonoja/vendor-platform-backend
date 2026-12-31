import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Auth from "../models/auth.model.js";
import connectDB from "../config/db.js";

const seedAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !password ||
      !password.trim() ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      throw new Error("Provide valid admin details in your .env file");
    }

    await connectDB();

    const existingAuth = await Auth.findOne({ email });

    if (existingAuth) {
      console.log("An account with this email already exists.");
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await Auth.create({
      email,
      passwordHash,
      role: "admin",
    });

    console.log("Administrator account created successfully.");

  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();