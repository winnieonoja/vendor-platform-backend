import express from "express";

import {
  getMyVendorProfile,
  updateMyVendorProfile,
  generateShopLink,
  uploadVendorLogo,
  getVendorShop,
  getAllVendors,
  getVendorById,
  updateVendorStatus,
} from "../controllers/vendor.controller.js";

import { protect } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { uploadImage } from "../middlewares/upload.middleware.js";
import { validateRequest } from "../middlewares/validation.middleware.js";

import { updateVendorValidator, vendorIdValidator, updateVendorStatusValidator, } from "../validators/vendor.validator.js";

const router = express.Router();

// VENDOR ROUTES
router.get( "/me", protect, authorize("vendor"), getMyVendorProfile );
router.patch( "/me", protect, authorize("vendor"), updateVendorValidator, validateRequest, updateMyVendorProfile );
router.post( "/me/shop-link", protect, authorize("vendor"), generateShopLink );
router.patch( "/upload-logo", protect, authorize("vendor"), uploadImage.single("logo"), uploadVendorLogo );

// PUBLIC ROUTES
router.get( "/shop/:shopLink", getVendorShop );

// ADMIN ROUTES
router.get( "/", protect, authorize("admin"), getAllVendors );
router.get( "/:vendorId", protect, authorize("admin"), vendorIdValidator, validateRequest, getVendorById );
router.patch( "/:vendorId/status", protect, authorize("admin"), updateVendorStatusValidator, validateRequest, updateVendorStatus );

export default router;