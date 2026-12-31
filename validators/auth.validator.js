import { body } from "express-validator";

// Common registration validation rules
const baseRegisterValidator = [
  body("firstName")
    .isString()
    .withMessage("First name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("First name is required"),

  body("lastName")
    .isString()
    .withMessage("Last name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Last name is required"),

  body("phoneNumber")
    .isString()
    .withMessage("Phone number must be a string")
    .bail()
    .isLength({ min: 11, max: 11 })
    .withMessage("Phone number must contain 11 digits")
    .bail()
    .matches(/^0\d{10}$/)
    .withMessage("Phone number must start with zero and contain only digits"),

  body("email")
    .isString()
    .withMessage("Email must be a string")
    .bail()
    .trim()
    .isEmail()
    .withMessage("A valid email address is required")
    .bail()
    .customSanitizer((value) => value.toLowerCase()),

  body("password")
    .isString()
    .withMessage("Password must be a string")
    .bail()
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters")
    .bail()
    .matches(/\S/)
    .withMessage("Password cannot contain only spaces")
    .bail()
    .isByteLength({ max: 72 })
    .withMessage("Password must not exceed 72 bytes"),

  body("acceptedTerms")
    .custom((value) => value === true)
    .withMessage("You must accept the Terms and Conditions"),
];

// Customer registration
export const registerCustomerValidator = [
  ...baseRegisterValidator,
];

// Vendor registration
export const registerVendorValidator = [
  ...baseRegisterValidator,

  body("businessName")
    .isString()
    .withMessage("Business name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Business name is required"),
];

// login
export const loginValidator = [
  body("email")
    .isString()
    .withMessage("Email must be a string")
    .bail()
    .trim()
    .isEmail()
    .withMessage("A valid email address is required")
    .bail()
    .customSanitizer((value) => value.toLowerCase()),

  body("password")
    .isString()
    .withMessage("Password must be a string")
    .bail()
    .matches(/\S/)
    .withMessage("Password cannot contain only spaces")
    .bail()
    .isByteLength({ max: 72 })
    .withMessage("Password must not exceed 72 bytes"),
];


export const changePasswordValidator = [
  body("currentPassword")
    .isString()
    .withMessage("Password must be a string")
    .bail()
    .matches(/\S/)
    .withMessage("Password cannot contain only spaces")
    .bail()
    .isByteLength({ max: 72 })
    .withMessage("Password must not exceed 72 bytes"),

  body("newPassword")
    .isString()
    .withMessage("Password must be a string")
    .bail()
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters")
    .bail()
    .matches(/\S/)
    .withMessage("Password cannot contain only spaces")
    .bail()
    .isByteLength({ max: 72 })
    .withMessage("Password must not exceed 72 bytes"),

  body("confirmPassword")
    .isString()
    .withMessage("Confirmation password must be a string")
    .bail()
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage("Passwords do not match"),
]