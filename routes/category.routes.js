import express from "express";
import { createCategory, getMyCategories, getCategoryById, updateCategory, deleteCategory, } from "../controllers/category.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { validateRequest } from "../middlewares/validation.middleware.js";
import { createCategoryValidator, categoryIdValidator, updateCategoryValidator, } from "../validators/category.validator.js";

const router = express.Router();

// All category endpoints are restricted to vendors
router.use(protect, authorize("vendor"));

// CREATE CATEGORY
router.post( "/", createCategoryValidator, validateRequest, createCategory );

// GET MY CATEGORIES
router.get("/", getMyCategories);

// GET CATEGORY BY ID
router.get( "/:categoryId", categoryIdValidator, validateRequest, getCategoryById );

// UPDATE CATEGORY
router.patch( "/:categoryId", updateCategoryValidator, validateRequest, updateCategory );

// DELETE CATEGORY
router.delete( "/:categoryId", categoryIdValidator, validateRequest, deleteCategory );

export default router;