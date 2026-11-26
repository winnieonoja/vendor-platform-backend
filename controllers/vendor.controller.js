import Vendor from "../models/vendor.model.js";
import { sendSuccess, sendError } from "../utils/response.util.js";
import cloudinary from "../config/cloudinary.js";

// GET MY VENDOR PROFILE
export const getMyVendorProfile = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({
      user: req.user._id,
    });

    if (!vendor) {
      return sendError(res, 404, "Vendor profile not found");
    }

    return sendSuccess(
      res,
      200,
      "Vendor profile retrieved successfully",
      vendor
    );

  } catch (error) {
    console.error("Get vendor profile error: ", error);
    return sendError(res, 500, "Failed to retrieve vendor profile");
  }
};


// UPDATE MY VENDOR PROFILE
export const updateMyVendorProfile = async (req, res) => {
  try {
    const {
      businessName,
      businessEmail,
      businessPhone,
      businessDescription,
      businessAddress,
      businessLogo,
    } = req.body;

    const updateFields = {};

    if (businessName !== undefined)
      updateFields.businessName = businessName;

    if (businessEmail !== undefined)
      updateFields.businessEmail = businessEmail.trim()
        ? businessEmail.trim().toLowerCase()
        : null;

    if (businessPhone !== undefined)
      updateFields.businessPhone = businessPhone;

    if (businessDescription !== undefined)
      updateFields.businessDescription = businessDescription;

    if (businessAddress !== undefined)
      updateFields.businessAddress = businessAddress;

    if (businessLogo !== undefined)
      updateFields.businessLogo = businessLogo;

    if (Object.keys(updateFields).length === 0) {
      return sendError(
        res,
        400,
        "Please provide at least one field to update"
      );
    }

    const vendor = await Vendor.findOneAndUpdate(
      { user: req.user._id },
      { $set: updateFields },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!vendor) {
      return sendError(res, 404, "Vendor profile not found");
    }

    return sendSuccess(
      res,
      200,
      "Vendor profile updated successfully",
      vendor
    );

  } catch (error) {
    console.error("Update vendor profile error: ", error);
    return sendError(res, 500, "Failed to update vendor profile");
  }
};

// UPLOAD VENDOR LOGO
export const uploadVendorLogo = async (req, res) => {
  try {
    if (!req.file) {
      return sendError(res, 400, "Please select a logo image");
    }

    const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

    const result = await cloudinary.uploader.upload(base64Image, {
      folder: "social-commerce/vendor-logos",
      transformation: [
        {
          width: 500,
          height: 500,
          crop: "limit",
        },
      ],
    });

    const vendor = await Vendor.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          businessLogo: result.secure_url,
        },
      },
      { new: true }
    );

    if (!vendor) {
      return sendError(res, 404, "Vendor profile not found");
    }

    return sendSuccess(
      res,
      200,
      "Vendor logo uploaded successfully",
      vendor
    );

  } catch (error) {
    console.error("Upload vendor logo error: ", error);
    return sendError(res, 500, "Failed to upload vendor logo");
  }
};