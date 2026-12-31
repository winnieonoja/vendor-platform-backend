import express from "express";
import { getMyProfile, updateMyProfile, getAllCustomers, getCustomerById, updateCustomerStatus, } from "../controllers/customer.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { validateRequest } from "../middlewares/validation.middleware.js";
import { updateCustomerValidator, customerIdValidator, updateCustomerStatusValidator, } from "../validators/customer.validator.js";

const router = express.Router();

// CUSTOMER ROUTES
router.get( "/me", protect, authorize("customer"), getMyProfile );
router.patch( "/me", protect, authorize("customer"), updateCustomerValidator, validateRequest, updateMyProfile );
// ADMIN ROUTES
router.get( "/", protect, authorize("admin"), getAllCustomers );
router.get( "/:customerId", protect, authorize("admin"), customerIdValidator, validateRequest, getCustomerById );
router.patch( "/:customerId/status", protect, authorize("admin"), updateCustomerStatusValidator, validateRequest, updateCustomerStatus );

export default router;