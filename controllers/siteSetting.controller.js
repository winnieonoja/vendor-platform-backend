import SiteSetting from "../models/siteSetting.model.js";
import { sendSuccess, sendError } from "../utils/response.util.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../utils/cloudinary.util.js";

// Fixed ID for the platform's single settings document
const SITE_SETTINGS_ID = "000000000000000000000001";


// GET SITE SETTINGS
export const getSiteSettings = async (req, res) => {
  try {
    // Retrieve the settings document using its fixed ID
    const settings = await SiteSetting.findById(SITE_SETTINGS_ID);

    // CONDITION 1:
    // If the settings document does not exist, return 404
    if (!settings) {
      return sendError(
        res,
        404,
        "Site settings not found"
      );
    }

    // Return the existing website settings
    return sendSuccess(
      res,
      200,
      "Site settings retrieved successfully",
      settings
    );

  } catch (error) {
    console.error("Get site settings error:", error);

    // Handle unexpected server errors
    return sendError(
      res,
      500,
      "Failed to retrieve site settings"
    );
  }
};


// CREATE OR UPDATE SITE SETTINGS
export const updateSiteSettings = async (req, res) => {
  // Keep track of new uploads in case saving fails
  const uploadedImages = [];

  try {
    const { siteName, baseUrl } = req.body;

    // Find the platform's existing settings
    const existingSettings = await SiteSetting.findById(SITE_SETTINGS_ID);

    // Check whether the administrator supplied any images
    const logoFile = req.files?.logo?.[0];
    const faviconFile = req.files?.favicon?.[0];

    // CONDITION 1: Validate fields required for initial creation
    if (!existingSettings) {
      if (
        typeof siteName !== "string" ||
        !siteName.trim() ||
        typeof baseUrl !== "string" ||
        !baseUrl.trim()
      ) {
        return sendError(
          res,
          400,
          "Site name and base URL are required"
        );
      }
    }

    // CONDITION 2: Validate fields supplied during updates
    if (
      (siteName !== undefined &&
        (typeof siteName !== "string" || !siteName.trim())) ||
      (baseUrl !== undefined &&
        (typeof baseUrl !== "string" || !baseUrl.trim()))
    ) {
      return sendError(
        res,
        400,
        "Site name and base URL must be valid non-empty strings"
      );
    }

    // Prepare the information to save
    const updateData = {};

    if (siteName !== undefined) {
      updateData.siteName = siteName.trim();
    }

    if (baseUrl !== undefined) {
      updateData.baseUrl = baseUrl.trim();
    }

    // CONDITION 3: Upload a new logo if provided
    if (logoFile) {
      const uploadedLogo = await uploadToCloudinary(
        logoFile,
        "image"
      );

      uploadedImages.push(uploadedLogo.publicId);

      updateData.logo = {
        url: uploadedLogo.url,
        publicId: uploadedLogo.publicId
      };
    }

    // CONDITION 4: Upload a new favicon if provided
    if (faviconFile) {
      const uploadedFavicon = await uploadToCloudinary(
        faviconFile,
        "image"
      );

      uploadedImages.push(uploadedFavicon.publicId);

      updateData.favicon = {
        url: uploadedFavicon.url,
        publicId: uploadedFavicon.publicId
      };
    }

    // CONDITION 5: Reject empty update requests
    if (Object.keys(updateData).length === 0) {
      return sendError(
        res,
        400,
        "Provide at least one field to update"
      );
    }

    let settings;
    let statusCode;
    let message;

    // CONDITION 6: Create settings if they do not exist
    if (!existingSettings) {
      settings = await SiteSetting.create({
        _id: SITE_SETTINGS_ID,
        ...updateData
      });

      statusCode = 201;
      message = "Site settings created successfully";

    } else {
      // Update the existing settings document
      settings = await SiteSetting.findByIdAndUpdate(
        SITE_SETTINGS_ID,
        { $set: updateData },
        {
          new: true,
          runValidators: true
        }
      );

      if (!settings) {
        const error = new Error("Site settings no longer exist");
        error.statusCode = 409;
        throw error;
      }

      statusCode = 200;
      message = "Site settings updated successfully";
    }

    // CONDITION 7: Delete old images only after saving succeeds
    if (existingSettings) {
      const oldImages = [];

      if (logoFile && existingSettings.logo?.publicId) {
        oldImages.push(existingSettings.logo.publicId);
      }

      if (faviconFile && existingSettings.favicon?.publicId) {
        oldImages.push(existingSettings.favicon.publicId);
      }

      for (const publicId of oldImages) {
        try {
          await deleteFromCloudinary(publicId, "image");
        } catch (deleteError) {
          // Do not fail the saved update because cleanup failed
          console.error("Old image cleanup error:", deleteError);
        }
      }
    }

    return sendSuccess(
      res,
      statusCode,
      message,
      settings
    );

  } catch (error) {
    console.error("Update site settings error:", error);

    // Remove newly uploaded images if the database operation failed
    for (const publicId of uploadedImages) {
      try {
        await deleteFromCloudinary(publicId, "image");
      } catch (cleanupError) {
        console.error("Image cleanup error:", cleanupError);
      }
    }

    // Handle duplicate settings creation
    if (error.code === 11000) {
      return sendError(
        res,
        409,
        "Site settings already exist. Please try updating again."
      );
    }

    if (error.statusCode === 409) {
      return sendError(
        res,
        409,
        error.message
      );
    }

    // Return a safe error response
    return sendError(
      res,
      500,
      "Failed to update site settings"
    );
  }
};