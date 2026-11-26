import express from "express";

import {
  getMyVendorProfile,
  getVendorShop,
  updateMyVendorProfile,
  uploadVendorLogo,
} from "../controllers/vendor.controller.js";

import { protect } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { uploadImage } from "../middlewares/upload.middleware.js";

const router = express.Router();

// GET MY VENDOR PROFILE
router.get(
  "/me",
  protect,
  authorize("vendor"),
  getMyVendorProfile
);

// UPDATE MY VENDOR PROFILE
router.put(
  "/me",
  protect,
  authorize("vendor"),
  updateMyVendorProfile
);

// UPLOAD VENDOR LOGO
router.put(
  "/upload-logo",
  protect,
  authorize("vendor"),
  uploadImage.single("logo"),
  uploadVendorLogo
);

// GET PUBLIC VENDOR SHOP
router.get("/shop/:shopLink", getVendorShop);

export default router;