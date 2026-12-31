import { body, param } from "express-validator";

// CREATE CATEGORY
export const createCategoryValidator = [
  body("name")
    .isString()
    .withMessage("Category name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Category name is required")
    .bail()
    .isLength({ max: 100 })
    .withMessage("Category name cannot exceed 100 characters"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string")
    .bail()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),
];

// VALIDATE CATEGORY ID
export const categoryIdValidator = [
  param("categoryId")
    .isMongoId()
    .withMessage("Invalid category ID"),
];

// UPDATE CATEGORY
export const updateCategoryValidator = [
  ...categoryIdValidator,

  body("name")
    .optional()
    .isString()
    .withMessage("Category name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Category name cannot be empty")
    .bail()
    .isLength({ max: 100 })
    .withMessage("Category name cannot exceed 100 characters"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string")
    .bail()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),
];