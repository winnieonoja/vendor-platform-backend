import User from "../models/user.model.js";
import Auth from "../models/auth.model.js";
import Vendor from "../models/vendor.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendSuccess, sendError } from "../utils/response.util.js";

// Generate JWT token
const generateToken = (auth) => {
  return jwt.sign(
    {
      authId: auth._id,
      userId: auth.user,
      role: auth.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// REGISTER USER
export const register = async (req, res) => {
  let session;

  try {
    session = await User.startSession();

    const {
      firstName,
      lastName,
      phoneNumber,
      email,
      password,
      acceptedTerms,
    } = req.body;

    if (!firstName || !lastName || !phoneNumber || !email || !password) {
      return sendError(res, 400, "All fields are required");
    }

    // Check if user accepted Terms and Conditions
    if (acceptedTerms !== true) {
      return sendError(
        res,
        400,
        "You must accept the Terms and Conditions"
      );
    }

    if (password.length < 8) {
      return sendError(res, 400, "Password must be at least 8 characters");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingAuth = await Auth.findOne({
      email: normalizedEmail,
    });

    if (existingAuth) {
      return sendError(res, 409, "Email already exists");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    let user;
    let auth;

    await session.withTransaction(async () => {
      [user] = await User.create(
        [
          {
            firstName,
            lastName,
            phoneNumber,
            acceptedTerms,
          },
        ],
        { session }
      );

      [auth] = await Auth.create(
        [
          {
            user: user._id,
            email: normalizedEmail,
            passwordHash,
          },
        ],
        { session }
      );
    });

    const token = generateToken(auth);

    return sendSuccess(res, 201, "Registration successful", {
      token,
      user,
    });

  } catch (error) {
    console.error("Register user error: ", error);

    if (error.code === 11000) {
      return sendError(res, 409, "Email or phone number already exists");
    }

    return sendError(res, 500, "Failed to register user");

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
    session = await User.startSession();

    const {
      firstName,
      lastName,
      phoneNumber,
      email,
      password,
      businessName,
      businessEmail,
      businessPhone,
      businessDescription,
      businessAddress,
      acceptedTerms,
    } = req.body;

    // Check required fields
    if (
      !firstName ||
      !lastName ||
      !phoneNumber ||
      !email ||
      !password ||
      !businessName ||
      !businessPhone ||
      !businessAddress
    ) {
      return sendError(res, 400, "Please provide all required fields");
    }

    // Check Terms and Conditions acceptance
    if (acceptedTerms !== true) {
      return sendError(
        res,
        400,
        "You must accept the Terms and Conditions to register as a vendor"
      );
    }

    // Check password length
    if (password.length < 8) {
      return sendError(res, 400, "Password must be at least 8 characters");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingAuth = await Auth.findOne({
      email: normalizedEmail,
    });

    if (existingAuth) {
      return sendError(res, 409, "Email already exists");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    let user;
    let auth;
    let vendor;

    await session.withTransaction(async () => {
      [user] = await User.create(
        [{ firstName, lastName, phoneNumber }],
        { session }
      );

      [auth] = await Auth.create(
        [
          {
            user: user._id,
            email: normalizedEmail,
            passwordHash,
            role: "vendor",
          },
        ],
        { session }
      );

      [vendor] = await Vendor.create(
        [
          {
            user: user._id,
            businessName,
            businessEmail: businessEmail?.trim().toLowerCase() || null,
            businessPhone,
            businessDescription,
            businessAddress,
            acceptedTerms,
          },
        ],
        { session }
      );
    });

    return sendSuccess(res, 201, "Vendor registration successful", {
      token: generateToken(auth),
      user,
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


// LOGIN USER/VENDOR
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, "Email and password are required");
    }

    const auth = await Auth.findOne({
      email: email.trim().toLowerCase(),
    })
      .select("+passwordHash")
      .populate("user");

    if (!auth || !auth.user) {
      return sendError(res, 401, "Invalid email or password");
    }

    if (!auth.isActive) {
      return sendError(res, 403, "Your account is inactive");
    }

    const isMatch = await bcrypt.compare(
      password,
      auth.passwordHash
    );

    if (!isMatch) {
      return sendError(res, 401, "Invalid email or password");
    }

    const token = generateToken(auth);

    return sendSuccess(res, 200, "Login successful", {
      token,
      user: auth.user,
      role: auth.role,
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
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Check required fields
    if (!currentPassword || !newPassword || !confirmPassword) {
      return sendError(res, 400, "All password fields are required");
    }

    // Check new password length
    if (newPassword.length < 8) {
      return sendError(
        res,
        400,
        "New password must be at least 8 characters"
      );
    }

    // Check password confirmation
    if (newPassword !== confirmPassword) {
      return sendError(res, 400, "New passwords do not match");
    }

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
