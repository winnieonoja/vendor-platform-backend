import Customer from "../models/customer.model.js";
import { sendSuccess, sendError } from "../utils/response.util.js";
import { uploadToCloudinary, deleteFromCloudinary, } from "../utils/cloudinary.util.js";
import Auth from "../models/auth.model.js";

// GET MY PROFILE
export const getMyProfile = async (req, res) => {
  try {
    const customer = req.customer;

    if (!customer) {
      return sendError(res, 404, "Customer not found");
    }

    const profile = {
      ...customer.toObject(),
      email: req.auth.email,
    };

    return sendSuccess(
      res,
      200,
      "Profile retrieved successfully",
      profile
    );

  } catch (error) {
    console.error("Get customer profile error:", error);

    return sendError(
      res,
      500,
      "Failed to retrieve customer profile"
    );
  }
};

// UPDATE MY PROFILE
export const updateMyProfile = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      phoneNumber,
      address,
    } = req.body;

    const updateFields = {};

    if (firstName !== undefined) updateFields.firstName = firstName;
    if (lastName !== undefined) updateFields.lastName = lastName;
    if (phoneNumber !== undefined) updateFields.phoneNumber = phoneNumber;
    if (address !== undefined) updateFields.address = address;

    if (Object.keys(updateFields).length === 0) {
      return sendError(
        res,
        400,
        "Please provide at least one field to update"
      );
    }

    const customer = await Customer.findByIdAndUpdate(
      req.customer._id,
      { $set: updateFields },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!customer) {
      return sendError(res, 404, "Customer not found");
    }

    const profile = {
      ...customer.toObject(),
      email: req.auth.email,
    };

    return sendSuccess(
      res,
      200,
      "Profile updated successfully",
      profile
    );

  } catch (error) {
    console.error("Update customer profile error:", error);

    if (error.code === 11000) {
      return sendError(res, 409, "Phone number already exists");
    }

    return sendError(
      res,
      500,
      "Failed to update customer profile"
    );
  }
};

// GET ALL CUSTOMERS - ADMIN
export const getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find()
      .populate("auth", "email isActive")
      .sort({ createdAt: -1 });

    return sendSuccess(
      res,
      200,
      "Customers retrieved successfully",
      customers
    );
  } catch (error) {
    console.error("Get all customers error:", error);

    return sendError(res, 500, "Failed to retrieve customers");
  }
};

// GET CUSTOMER BY ID - ADMIN
export const getCustomerById = async (req, res) => {
  try {
    const { customerId } = req.params;

    const customer = await Customer.findById(customerId)
      .populate("auth", "email isActive");

    if (!customer) {
      return sendError(res, 404, "Customer not found");
    }

    return sendSuccess(
      res,
      200,
      "Customer retrieved successfully",
      customer
    );
  } catch (error) {
    console.error("Get customer error:", error);

    return sendError(res, 500, "Failed to retrieve customer");
  }
};

// UPDATE CUSTOMER STATUS - ADMIN
export const updateCustomerStatus = async (req, res) => {
  try {
    const { customerId } = req.params;
    const { isActive } = req.body;

    const customer = await Customer.findById(customerId);

    if (!customer) {
      return sendError(res, 404, "Customer not found");
    }

    const auth = await Auth.findOneAndUpdate(
      { _id: customer.auth, role: "customer" },
      { $set: { isActive } },
      { new: true, runValidators: true }
    ).select("email isActive role");

    if (!auth) {
      return sendError(res, 404, "Authentication account not found");
    }

    return sendSuccess(
      res,
      200,
      isActive
        ? "Customer account activated successfully"
        : "Customer account deactivated successfully",
      auth
    );
  } catch (error) {
    console.error("Update customer status error:", error);

    return sendError(res, 500, "Failed to update customer status");
  }
};

