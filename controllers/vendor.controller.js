import Vendor from "../models/vendor.model.js";
import Auth from "../models/auth.model.js";
import { sendSuccess, sendError } from "../utils/response.util.js";
import { uploadToCloudinary, deleteFromCloudinary, } from "../utils/cloudinary.util.js";

// GET MY VENDOR PROFILE
export const getMyVendorProfile = async (req, res) => {
  try {
    const vendor = req.vendor;

    if (!vendor) {
      return sendError(res, 404, "Vendor profile not found");
    }

    const profile = {
      ...vendor.toObject(),
      email: req.auth.email,
      isActive: req.auth.isActive,
    };

    return sendSuccess(
      res,
      200,
      "Vendor profile retrieved successfully",
      profile
    );
  } catch (error) {
    console.error("Get vendor profile error:", error);

    return sendError(res, 500, "Failed to retrieve vendor profile");
  }
};

// UPDATE MY VENDOR PROFILE
export const updateMyVendorProfile = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      phoneNumber,
      businessName,
      businessEmail,
      businessPhone,
      businessDescription,
      businessAddress,
    } = req.body;

    const updateFields = {};

    if (firstName !== undefined)
      updateFields.firstName = firstName;

    if (lastName !== undefined)
      updateFields.lastName = lastName;

    if (phoneNumber !== undefined)
      updateFields.phoneNumber = phoneNumber;

    if (businessName !== undefined)
      updateFields.businessName = businessName;

    if (businessEmail !== undefined)
      updateFields.businessEmail = businessEmail || null;

    if (businessPhone !== undefined)
      updateFields.businessPhone = businessPhone;

    if (businessDescription !== undefined)
      updateFields.businessDescription = businessDescription;

    if (businessAddress !== undefined)
      updateFields.businessAddress = businessAddress;

    if (Object.keys(updateFields).length === 0) {
      return sendError(
        res,
        400,
        "Please provide at least one field to update"
      );
    }

    const vendor = await Vendor.findByIdAndUpdate(
      req.vendor._id,
      { $set: updateFields },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!vendor) {
      return sendError(res, 404, "Vendor profile not found");
    }

    const profile = {
      ...vendor.toObject(),
      email: req.auth.email,
      isActive: req.auth.isActive,
    };

    return sendSuccess(
      res,
      200,
      "Vendor profile updated successfully",
      profile
    );
  } catch (error) {
    console.error("Update vendor profile error:", error);

    if (error.code === 11000) {
      return sendError(res, 409, "Phone number already exists");
    }

    return sendError(res, 500, "Failed to update vendor profile");
  }
};

// GENERATE SHOP LINK
export const generateShopLink = async (req, res) => {
  try {
    const vendor = req.vendor;

    if (vendor.shopLink) {
      return sendSuccess(
        res,
        200,
        "Shop link already exists",
        { shopLink: vendor.shopLink }
      );
    }

    const baseLink =
      vendor.businessName
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "shop";

    let count = 1;

    while (count <= 50) {
      const shopLink =
        count === 1 ? baseLink : `${baseLink}-${count}`;

      try {
        const updatedVendor = await Vendor.findOneAndUpdate(
          {
            _id: vendor._id,
            shopLink: { $in: [null, ""] },
          },
          { $set: { shopLink } },
          { new: true, runValidators: true }
        );

        if (updatedVendor) {
          return sendSuccess(
            res,
            201,
            "Shop link generated successfully",
            { shopLink: updatedVendor.shopLink }
          );
        }

        const existingVendor = await Vendor.findById(vendor._id);

        if (!existingVendor) {
          return sendError(res, 404, "Vendor not found");
        }

        if (existingVendor.shopLink) {
          return sendSuccess(
            res,
            200,
            "Shop link already exists",
            { shopLink: existingVendor.shopLink }
          );
        }

      } catch (error) {
        if (error.code !== 11000) {
          throw error;
        }
      }

      count++;
    }

    return sendError(
      res,
      409,
      "Unable to generate a unique shop link"
    );

  } catch (error) {
    console.error("Generate shop link error:", error);

    return sendError(res, 500, "Failed to generate shop link");
  }
};

// CLOUDINARY CLEANUP HELPER
const cleanupLogo = async (publicId) => {
  if (!publicId) return;

  try {
    await deleteFromCloudinary(publicId, "image");
  } catch (error) {
    console.error("Logo cleanup error:", error);
  }
};

// UPLOAD VENDOR LOGO
export const uploadVendorLogo = async (req, res) => {
  try {
    if (!req.file) {
      return sendError(res, 400, "Please select a logo image");
    }

    const uploadedLogo = await uploadToCloudinary(
      req.file,
      "image"
    );

    const businessLogo = {
      url: uploadedLogo.url,
      publicId: uploadedLogo.publicId,
    };

    let previousVendor;

    try {
      previousVendor = await Vendor.findByIdAndUpdate(
        req.vendor._id,
        { $set: { businessLogo } },
        {
          new: false,
          runValidators: true,
        }
      );
    } catch (error) {
      throw error;
    }

    if (!previousVendor) {
      await cleanupLogo(uploadedLogo.publicId);

      return sendError(res, 404, "Vendor profile not found");
    }

    // Delete the previous logo after saving the new one
    await cleanupLogo(previousVendor.businessLogo?.publicId);

    return sendSuccess(
      res,
      200,
      "Vendor logo uploaded successfully",
      { businessLogo }
    );

  } catch (error) {
    console.error("Upload vendor logo error:", error);

    if (error.statusCode === 400 || error.statusCode === 415) {
      return sendError(res, error.statusCode, error.message);
    }

    return sendError(res, 500, "Failed to upload vendor logo");
  }
};

// GET PUBLIC VENDOR SHOP
export const getVendorShop = async (req, res) => {
  try {
    const { shopLink } = req.params;

    const vendor = await Vendor.findOne({ shopLink })
      .select(
        "auth businessName shopLink businessDescription businessAddress businessEmail businessPhone businessLogo.url"
      );

    if (!vendor) {
      return sendError(res, 404, "Shop not found");
    }

    const activeAccount = await Auth.exists({
      _id: vendor.auth,
      role: "vendor",
      isActive: true,
    });

    if (!activeAccount) {
      return sendError(res, 404, "Shop not found");
    }

    // Remove the private authentication reference
    const shop = vendor.toObject();
    delete shop.auth;

    return sendSuccess(
      res,
      200,
      "Shop retrieved successfully",
      shop
    );

  } catch (error) {
    console.error("Get vendor shop error:", error);

    return sendError(res, 500, "Failed to retrieve shop");
  }
};

// GET ALL VENDORS - ADMIN
export const getAllVendors = async (req, res) => {
  try {
    const vendors = await Vendor.find()
      .select("-isActive")
      .populate("auth", "email isActive")
      .sort({ createdAt: -1 });

    return sendSuccess(
      res,
      200,
      "Vendors retrieved successfully",
      vendors
    );

  } catch (error) {
    console.error("Get all vendors error:", error);

    return sendError(res, 500, "Failed to retrieve vendors");
  }
};

// GET VENDOR BY ID - ADMIN
export const getVendorById = async (req, res) => {
  try {
    const { vendorId } = req.params;

    const vendor = await Vendor.findById(vendorId)
      .select("-isActive")
      .populate("auth", "email isActive");

    if (!vendor) {
      return sendError(res, 404, "Vendor not found");
    }

    return sendSuccess(
      res,
      200,
      "Vendor retrieved successfully",
      vendor
    );

  } catch (error) {
    console.error("Get vendor error:", error);

    return sendError(res, 500, "Failed to retrieve vendor");
  }
};

// UPDATE VENDOR STATUS - ADMIN
export const updateVendorStatus = async (req, res) => {
  try {
    const { vendorId } = req.params;
    const { isActive } = req.body;

    const vendor = await Vendor.findById(vendorId);

    if (!vendor) {
      return sendError(res, 404, "Vendor not found");
    }

    const auth = await Auth.findOneAndUpdate(
      {
        _id: vendor.auth,
        role: "vendor",
      },
      { $set: { isActive } },
      {
        new: true,
        runValidators: true,
      }
    ).select("email isActive role");

    if (!auth) {
      return sendError(
        res,
        404,
        "Authentication account not found"
      );
    }

    return sendSuccess(
      res,
      200,
      isActive
        ? "Vendor account activated successfully"
        : "Vendor account deactivated successfully",
      auth
    );

  } catch (error) {
    console.error("Update vendor status error:", error);

    return sendError(res, 500, "Failed to update vendor status");
  }
};