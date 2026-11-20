import User from "../models/user.model.js";
import { sendSuccess, sendError } from "../utils/response.util.js";

// GET MY PROFILE
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return sendError(res, 404, "User not found");
    }

    return sendSuccess(
      res,
      200,
      "Profile retrieved successfully",
      user
    );

  } catch (error) {
    console.error("Get user profile error: ", error);

    return sendError(
      res,
      500,
      "Failed to retrieve user profile",
      error.message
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
      profilePicture,
    } = req.body;

    const updateFields = {};

    if (firstName !== undefined) updateFields.firstName = firstName;
    if (lastName !== undefined) updateFields.lastName = lastName;
    if (phoneNumber !== undefined) updateFields.phoneNumber = phoneNumber;
    if (address !== undefined) updateFields.address = address;
    if (profilePicture !== undefined) updateFields.profilePicture = profilePicture;

    if (Object.keys(updateFields).length === 0) {
      return sendError(
        res,
        400,
        "Please provide at least one field to update"
      );
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateFields },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!user) {
      return sendError(res, 404, "User not found");
    }

    return sendSuccess(
      res,
      200,
      "Profile updated successfully",
      user
    );

  } catch (error) {
    console.error("Update user profile error: ", error);

    if (error.code === 11000) {
      return sendError(res, 409, "Phone number already exists");
    }

    return sendError(
      res,
      500,
      "Failed to update user profile",
      error.message
    );
  }
};
