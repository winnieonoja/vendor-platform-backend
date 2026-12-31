import Customer from "../models/customer.model.js";
import Auth from "../models/auth.model.js";
import Vendor from "../models/vendor.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendSuccess, sendError } from "../utils/response.util.js";
import crypto from "node:crypto";
import { sendEmail } from "../utils/email.util.js";

// Generate JWT token
const generateToken = (auth) => {
  return jwt.sign(
    {
      authId: auth._id,
      role: auth.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// REGISTER CUSTOMER
export const register = async (req, res) => {
  let session;

  try {
    session = await Customer.startSession();

    const {
      firstName,
      lastName,
      phoneNumber,
      email,
      password,
      acceptedTerms,
    } = req.body;


    const existingAuth = await Auth.findOne({ email });

    if (existingAuth) {
      return sendError(res, 409, "Email already exists");
    }

    const existingCustomer = await Customer.findOne({ phoneNumber });
    if (existingCustomer) {
      return sendError(res, 409, "Phone number already exists");
    }

    const passwordHash = await bcrypt.hash(password, 12);



    let auth;
    let customer;

    await session.withTransaction(async () => {

      [auth] = await Auth.create(
        [
          {
            email,
            passwordHash,
            role: "customer"
          },
        ],
        { session }
      );

      [customer] = await Customer.create(
        [
          {
            auth: auth._id,
            firstName,
            lastName,
            phoneNumber,
            acceptedTerms,
          },
        ],
        { session }
      );

    });


    const token = generateToken(auth);

    return sendSuccess(res, 201, "Registration successful", {
      token,
      customer,
    });

  } catch (error) {
    console.error("Register customer error: ", error);

    if (error.code === 11000) {
      return sendError(res, 409, "Email or phone number already exists");
    }

    return sendError(res, 500, "Failed to register customer");

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// REGISTER VENDOR
export const registerVendor = async (req, res) => {
  let session;

  try {
    session = await Vendor.startSession();

    const {
      firstName,
      lastName,
      phoneNumber,
      email,
      password,
      businessName,
      acceptedTerms,
    } = req.body;


    const existingAuth = await Auth.findOne({
      email,
    });

    if (existingAuth) {
      return sendError(res, 409, "Email already exists");
    }

    const existingVendor = await Vendor.findOne({ phoneNumber });
    if (existingVendor) {
      return sendError(res, 409, "Phone number already exists");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    let auth;
    let vendor;

    await session.withTransaction(async () => {


      [auth] = await Auth.create(
        [
          {
            email,
            passwordHash,
            role: "vendor",
          },
        ],
        { session }
      );

      [vendor] = await Vendor.create(
        [
          {
            auth: auth._id,
            firstName,
            lastName,
            businessName,
            phoneNumber,
            acceptedTerms,
          },
        ],
        { session }
      );

    });

    const token = generateToken(auth);

    return sendSuccess(res, 201, "Registration successful", {
      token,
      vendor,
    });



  } catch (error) {
    console.error("Register vendor error: ", error);

    if (error.code === 11000) {
      return sendError(res, 409, "Email or phone number already exists");
    }

    return sendError(
      res,
      500,
      "Failed to register vendor"
    );

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};


// LOGIN 
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const auth = await Auth.findOne({ email })
      .select("+passwordHash");

    if (!auth) {
      return sendError(res, 401, "Invalid email or password");
    }

    const isMatch = await bcrypt.compare(
      password,
      auth.passwordHash
    );

    if (!isMatch) {
      return sendError(res, 401, "Invalid email or password");
    }

    if (!auth.isActive) {
      return sendError(res, 403, "Your account is inactive");
    }

    let profile = null;
    if (auth.role === "customer") {
      profile = await Customer.findOne({ auth: auth._id });
    } else if (auth.role === "vendor") {
      profile = await Vendor.findOne({ auth: auth._id });
    }

    if (
      (auth.role === "customer" || auth.role === "vendor") &&
      !profile
    ) {
      return sendError(res, 403, "Profile not found");
    }

    const token = generateToken(auth);

    return sendSuccess(res, 200, "Login successful", {
      token,
      role: auth.role,
      profile
    });

  } catch (error) {
    console.error("Login user error: ", error);

    return sendError(
      res,
      500,
      "Failed to login",
    );
  }
};

// CHANGE PASSWORD
export const changePassword = async (req, res) => {
  try {

    const { currentPassword, newPassword } = req.body;

    // Get authenticated account and password hash
    const auth = await Auth.findById(req.auth._id).select("+passwordHash");

    if (!auth) {
      return sendError(res, 404, "Authentication account not found");
    }

    // Verify current password
    const isMatch = await bcrypt.compare(
      currentPassword,
      auth.passwordHash
    );

    if (!isMatch) {
      return sendError(res, 401, "Current password is incorrect");
    }

    // Prevent reusing the current password
    if (await bcrypt.compare(newPassword, auth.passwordHash)) {
      return sendError(
        res,
        400,
        "New password must be different from current password"
      );
    }

    // Hash new password
    auth.passwordHash = await bcrypt.hash(newPassword, 12);

    await auth.save();

    return sendSuccess(
      res,
      200,
      "Password changed successfully"
    );

  } catch (error) {
    console.error("Change password error: ", error);

    return sendError(
      res,
      500,
      "Failed to change password",
    );
  }
};
