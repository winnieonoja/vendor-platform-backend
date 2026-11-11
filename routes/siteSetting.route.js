import express from "express";

import {
  getSiteSettings,
  updateSiteSettings
} from "../controllers/siteSetting.controller.js";

import { uploadImage } from "../middlewares/upload.middleware.js";

const router = express.Router();

// PUBLIC: Retrieve website settings
router.get("/", getSiteSettings);

// ADMIN ONLY: Create or update website settings
// Activate after Developer 1 completes authentication middleware.

// router.patch(
//   "/",
//   protect,
//   authorizeRoles("admin"),
//   uploadImage.fields([
//     { name: "logo", maxCount: 1 },
//     { name: "favicon", maxCount: 1 }
//   ]),
//   updateSiteSettings
// );

export default router;