import express from "express";

import { register,registerVendor,login} from "../controllers/auth.controller.js";

const router = express.Router();

// Customer registration
router.post("/register", register);

// Vendor registration
router.post("/register-vendor", registerVendor);

// Customer and vendor login
router.post("/login", login);

export default router;
