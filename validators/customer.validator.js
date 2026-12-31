import { body, param } from "express-validator";

export const updateCustomerValidator = [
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

  body("address")
    .optional()
    .isString()
    .withMessage("Adress must be a string")
    .bail()
    .trim(),

  body("phoneNumber")
    .optional()
    .isString()
    .withMessage("Phone number must be a string")
    .bail()
    .isLength({ min: 11, max: 11 })
    .withMessage("Phone number must contain 11 digits")
    .bail()
    .matches(/^0\d{10}$/)
    .withMessage("Phone number must start with zero and contain only digits"),
];

// Validate customer ID
export const customerIdValidator = [
  param("customerId")
    .isMongoId()
    .withMessage("Invalid customer ID"),
];

// Validate customer account status
export const updateCustomerStatusValidator = [
  ...customerIdValidator,

  body("isActive")
    .custom((value) => typeof value === "boolean")
    .withMessage("Account status must be true or false"),
];