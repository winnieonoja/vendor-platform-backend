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
    } = req.body;

    if (!firstName || !lastName || !phoneNumber || !email || !password) {
      return sendError(res, 400, "All fields are required");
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
        [{ firstName, lastName, phoneNumber }],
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
    if (error.code === 11000) {
      return sendError(res, 409, "Email or phone number already exists");
    }

    return sendError(res, 500, error.message);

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
    } = req.body;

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
    if (error.code === 11000) {
      return sendError(res, 409, "Email or phone number already exists");
    }

    return sendError(res, 500, error.message);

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
    return sendError(res, 500, error.message);
  }
};
