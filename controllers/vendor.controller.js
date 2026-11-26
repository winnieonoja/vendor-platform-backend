import Vendor from "../models/vendor.model.js";
import { sendSuccess, sendError } from "../utils/response.util.js";
import cloudinary from "../config/cloudinary.js";

// GENERATE UNIQUE SHOP LINK
const generateShopLink = async (businessName, vendorId) => {
  const baseLink = businessName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "shop";

  let shopLink = baseLink;
  let count = 1;

  while (
    await Vendor.findOne({
      shopLink,
      _id: { $ne: vendorId },
    })
  ) {
    count++;
    shopLink = `${baseLink}-${count}`;
  }

  return shopLink;
};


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

    const vendor = await Vendor.findOne({
      user: req.user._id,
    });

    if (!vendor) {
      return sendError(res, 404, "Vendor profile not found");
    }

    if (
      businessName === undefined &&
      businessEmail === undefined &&
      businessPhone === undefined &&
      businessDescription === undefined &&
      businessAddress === undefined &&
      businessLogo === undefined &&
      vendor.shopLink
    ) {
      return sendError(
        res,
        400,
        "Please provide at least one field to update"
      );
    }

    if (businessName !== undefined) {
      vendor.businessName = businessName;
      vendor.shopLink = await generateShopLink(
        businessName,
        vendor._id
      );
    }

    if (businessEmail !== undefined) {
      vendor.businessEmail = businessEmail.trim()
        ? businessEmail.trim().toLowerCase()
        : null;
    }

    if (businessPhone !== undefined)
      vendor.businessPhone = businessPhone;

    if (businessDescription !== undefined)
      vendor.businessDescription = businessDescription;

    if (businessAddress !== undefined)
      vendor.businessAddress = businessAddress;

    if (businessLogo !== undefined)
      vendor.businessLogo = businessLogo;

    // Generate a shop link for existing vendors without one
    if (!vendor.shopLink) {
      vendor.shopLink = await generateShopLink(
        vendor.businessName,
        vendor._id
      );
    }

    await vendor.save();

    return sendSuccess(
      res,
      200,
      "Vendor profile updated successfully",
      vendor
    );
  } catch (error) {
    console.error("Update vendor profile error: ", error);

    if (error.code === 11000) {
      return sendError(res, 409, "Shop link already exists");
    }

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


// GET PUBLIC VENDOR SHOP
export const getVendorShop = async (req, res) => {
  try {
    const { shopLink } = req.params;

    const vendor = await Vendor.findOne({
      shopLink,
      isActive: true,
    }).select(
      "businessName shopLink businessDescription businessAddress businessLogo"
    );

    if (!vendor) {
      return sendError(res, 404, "Shop not found");
    }

    return sendSuccess(
      res,
      200,
      "Shop retrieved successfully",
      vendor
    );
  } catch (error) {
    console.error("Get vendor shop error: ", error);
    return sendError(res, 500, "Failed to retrieve shop");
  }
};
