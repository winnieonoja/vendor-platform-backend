import express from "express";

import { register,registerVendor,login, changePassword} from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Customer registration
router.post("/register", register);

// Vendor registration
router.post("/register-vendor", registerVendor);

// Customer and vendor login
router.post("/login", login);

router.patch("/change-password", protect, changePassword);


export default router;
