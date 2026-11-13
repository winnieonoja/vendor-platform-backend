import User from "../models/user.js";
import Auth from "../models/auth.js";
import Vendor from "../models/vendor.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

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
  const session = await User.startSession();

  try {
    const {
      firstName,
      lastName,
      phoneNumber,
      email,
      password,
    } = req.body;

    // Check required fields
    if (!firstName || !lastName || !phoneNumber || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if email already exists
    const existingAuth = await Auth.findOne({
      email: normalizedEmail,
    });

    if (existingAuth) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    let user;
    let auth;

    // Save User and Auth together
    await session.withTransaction(async () => {
      [user] = await User.create(
        [
          {
            firstName,
            lastName,
            phoneNumber,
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

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  } finally {
    await session.endSession();
  }
};

//REGISTER VENDOR
export const registerVendor = async (req, res) => {
  const session = await User.startSession();
  try {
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

    // Validate required fields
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
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if email already exists
    const existingAuth = await Auth.findOne({
      email: normalizedEmail,
    });

    if (existingAuth) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    let user;
    let auth;
    let vendor;

    // Create all three records together
    await session.withTransaction(async () => {
      [user] = await User.create(
        [{
          firstName,
          lastName,
          phoneNumber,
        }],
        { session }
      );

      [auth] = await Auth.create(
        [{
          user: user._id,
          email: normalizedEmail,
          passwordHash,
          role: "vendor",
        }],
        { session }
      );

      [vendor] = await Vendor.create(
        [{
          user: user._id,
          businessName,
          businessEmail: businessEmail?.trim().toLowerCase() || null,
          businessPhone,
          businessDescription,
          businessAddress,
          verificationStatus: "pending",
        }],
        { session }
      );
    });

    return res.status(201).json({
      success: true,
      message: "Vendor registration successful. Awaiting verification.",
      token: generateToken(auth),
      user,
      vendor,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  } finally {
    await session.endSession();
  }
};

// LOGIN USER/VENDOR
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find authentication record
    const auth = await Auth.findOne({
      email: email.trim().toLowerCase(),
    })
      .select("+passwordHash")
      .populate("user");

    if (!auth || !auth.user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!auth.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(
      password,
      auth.passwordHash
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(auth);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: auth.user,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
