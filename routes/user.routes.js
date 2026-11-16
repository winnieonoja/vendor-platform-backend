
import express from "express";
import {
  getMyProfile,
  updateMyProfile,
} from "../controllers/user.controller.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

// GET MY PROFILE
router.get("/me", protect, getMyProfile);

// UPDATE MY PROFILE
router.put("/me", protect, updateMyProfile);

export default router;
