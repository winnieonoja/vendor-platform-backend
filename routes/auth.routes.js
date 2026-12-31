import express from "express";

import { register,registerVendor,login, changePassword} from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.middleware.js";

import { registerCustomerValidator, registerVendorValidator, loginValidator, changePasswordValidator } from "../validators/auth.validator.js";
import { validateRequest } from "../middlewares/validation.middleware.js";

const router = express.Router();

// Customer registration
router.post( "/register-customer", registerCustomerValidator, validateRequest, register );

// Vendor registration
router.post("/register-vendor", registerVendorValidator, validateRequest, registerVendor);

// Customer and vendor login
router.post("/login", loginValidator, login);

router.patch("/change-password", protect, changePasswordValidator, validateRequest, changePassword);


export default router;
