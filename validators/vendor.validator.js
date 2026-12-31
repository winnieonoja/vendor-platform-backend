import { body, param } from "express-validator";

// UPDATE VENDOR PROFILE
export const updateVendorValidator = [
  body("firstName")
    .optional()
    .isString()
    .withMessage("First name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("First name cannot be empty"),

  body("lastName")
    .optional()
    .isString()
    .withMessage("Last name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Last name cannot be empty"),

  body("phoneNumber")
    .optional()
    .isString()
    .withMessage("Phone number must be a string")
    .bail()
    .matches(/^0\d{10}$/)
    .withMessage("Phone number must contain 11 digits and start with zero"),

  body("businessName")
    .optional()
    .isString()
    .withMessage("Business name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Business name cannot be empty"),

  body("businessEmail")
    .optional()
    .isString()
    .withMessage("Business email must be a string")
    .bail()
    .trim()
    .if((value) => value !== "")
    .isEmail()
    .withMessage("A valid business email is required")
    .bail()
    .customSanitizer((value) => value.toLowerCase()),

  body("businessPhone")
    .optional()
    .isString()
    .withMessage("Business phone must be a string")
    .bail()
    .matches(/^(?:0\d{10})?$/)
    .withMessage("Business phone must contain 11 digits and start with zero"),

  body("businessDescription")
    .optional()
    .isString()
    .withMessage("Business description must be a string")
    .bail()
    .trim(),

  body("businessAddress")
    .optional()
    .isString()
    .withMessage("Business address must be a string")
    .bail()
    .trim(),
];

// VALIDATE VENDOR ID
export const vendorIdValidator = [
  param("vendorId")
    .isMongoId()
    .withMessage("Invalid vendor ID"),
];

// UPDATE VENDOR STATUS
export const updateVendorStatusValidator = [
  ...vendorIdValidator,

  body("isActive")
    .custom((value) => typeof value === "boolean")
    .withMessage("Account status must be true or false"),
];