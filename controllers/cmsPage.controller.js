import mongoose from "mongoose";
import CmsPage from "../models/cmsPage.model.js";
import { sendSuccess, sendError } from "../utils/response.util.js";

// Check whether a value is a non-empty string
const isValidText = (value) => {
  return typeof value === "string" && value.trim().length > 0;
};

// Check whether a slug contains only lowercase letters,
// numbers, and hyphens between words
const isValidSlug = (slug) => {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
};


// 1. CREATE CMS PAGE - ADMIN ONLY
export const createCmsPage = async (req, res) => {
  try {
    const { title, slug, content, isPublished } = req.body;

    // CONDITION 1: Check that all required fields are valid
    if (
      !isValidText(title) ||
      !isValidText(slug) ||
      !isValidText(content)
    ) {
      return sendError(
        res,
        400,
        "Title, slug and content are required"
      );
    }

    // Convert slug to lowercase and remove extra spaces
    const formattedSlug = slug.trim().toLowerCase();

    // CONDITION 2: Reject invalid slug formats
    if (!isValidSlug(formattedSlug)) {
      return sendError(
        res,
        400,
        "Slug must contain only letters, numbers and hyphens"
      );
    }

    // CONDITION 3: Check that isPublished is a boolean if provided
    if (
      isPublished !== undefined &&
      typeof isPublished !== "boolean"
    ) {
      return sendError(
        res,
        400,
        "isPublished must be true or false"
      );
    }

    // Create the page in MongoDB
    const page = await CmsPage.create({
      title: title.trim(),
      slug: formattedSlug,
      content: content.trim(),
      isPublished: isPublished ?? false
    });

    return sendSuccess(
      res,
      201,
      "CMS page created successfully",
      page
    );

  } catch (error) {
    console.error("Create CMS page error:", error);

    // CONDITION 4: Handle duplicate slugs
    if (error.code === 11000) {
      return sendError(
        res,
        409,
        "A CMS page with this slug already exists"
      );
    }

    return sendError(res, 500, "Failed to create CMS page");
  }
};


// 2. GET ALL CMS PAGES - ADMIN ONLY
export const getAllCmsPages = async (req, res) => {
  try {
    // Retrieve both published and unpublished pages
    const pages = await CmsPage.find().sort({ createdAt: -1 });

    return sendSuccess(
      res,
      200,
      "CMS pages retrieved successfully",
      pages
    );

  } catch (error) {
    console.error("Get all CMS pages error:", error);

    return sendError(res, 500, "Failed to retrieve CMS pages");
  }
};


// 3. GET PUBLISHED CMS PAGES - PUBLIC
export const getPublishedCmsPages = async (req, res) => {
  try {
    // Only retrieve pages visible to the public
    const pages = await CmsPage.find({
      isPublished: true
    }).sort({ createdAt: -1 });

    return sendSuccess(
      res,
      200,
      "Published CMS pages retrieved successfully",
      pages
    );

  } catch (error) {
    console.error("Get published CMS pages error:", error);

    return sendError(res, 500, "Failed to retrieve published pages");
  }
};


// 4. GET SINGLE CMS PAGE BY ID - ADMIN ONLY
export const getSingleCmsPage = async (req, res) => {
  try {
    const { id } = req.params;

    // CONDITION 1: Check whether the ID is valid
    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, 400, "Invalid CMS page ID");
    }

    // Find the page using its MongoDB ID
    const page = await CmsPage.findById(id);

    // CONDITION 2: Check whether the page exists
    if (!page) {
      return sendError(res, 404, "CMS page not found");
    }

    return sendSuccess(
      res,
      200,
      "CMS page retrieved successfully",
      page
    );

  } catch (error) {
    console.error("Get single CMS page error:", error);

    return sendError(res, 500, "Failed to retrieve CMS page");
  }
};


// 5. GET CMS PAGE BY SLUG - PUBLIC
export const getCmsPageBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    // Retrieve only a published page matching the slug
    const page = await CmsPage.findOne({
      slug: slug.toLowerCase(),
      isPublished: true
    });

    // CONDITION: Return 404 if the page is not found or unpublished
    if (!page) {
      return sendError(res, 404, "CMS page not found");
    }

    return sendSuccess(
      res,
      200,
      "CMS page retrieved successfully",
      page
    );

  } catch (error) {
    console.error("Get CMS page by slug error:", error);

    return sendError(res, 500, "Failed to retrieve CMS page");
  }
};


// 6. UPDATE CMS PAGE - ADMIN ONLY
export const updateCmsPage = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, slug, content, isPublished } = req.body;

    // CONDITION 1: Validate the MongoDB ID
    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, 400, "Invalid CMS page ID");
    }

    // Store only the fields provided for updating
    const updateData = {};

    // CONDITION 2: Validate title when provided
    if (title !== undefined) {
      if (!isValidText(title)) {
        return sendError(res, 400, "Invalid page title");
      }

      updateData.title = title.trim();
    }

    // CONDITION 3: Validate slug when provided
    if (slug !== undefined) {
      if (!isValidText(slug)) {
        return sendError(res, 400, "Invalid page slug");
      }

      const formattedSlug = slug.trim().toLowerCase();

      if (!isValidSlug(formattedSlug)) {
        return sendError(res, 400, "Invalid page slug format");
      }

      updateData.slug = formattedSlug;
    }

    // CONDITION 4: Validate content when provided
    if (content !== undefined) {
      if (!isValidText(content)) {
        return sendError(res, 400, "Invalid page content");
      }

      updateData.content = content.trim();
    }

    // CONDITION 5: Validate publication status when provided
    if (isPublished !== undefined) {
      if (typeof isPublished !== "boolean") {
        return sendError(
          res,
          400,
          "isPublished must be true or false"
        );
      }

      updateData.isPublished = isPublished;
    }

    // CONDITION 6: Reject requests without update fields
    if (Object.keys(updateData).length === 0) {
      return sendError(
        res,
        400,
        "Provide at least one field to update"
      );
    }

    // Update the page and return the updated document
    const updatedPage = await CmsPage.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    );

    // CONDITION 7: Check whether the page exists
    if (!updatedPage) {
      return sendError(res, 404, "CMS page not found");
    }

    return sendSuccess(
      res,
      200,
      "CMS page updated successfully",
      updatedPage
    );

  } catch (error) {
    console.error("Update CMS page error:", error);

    // CONDITION 8: Handle duplicate slugs
    if (error.code === 11000) {
      return sendError(
        res,
        409,
        "A CMS page with this slug already exists"
      );
    }

    return sendError(res, 500, "Failed to update CMS page");
  }
};


// 7. DELETE CMS PAGE - ADMIN ONLY
export const deleteCmsPage = async (req, res) => {
  try {
    const { id } = req.params;

    // CONDITION 1: Validate the MongoDB ID
    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, 400, "Invalid CMS page ID");
    }

    // Find and delete the page
    const deletedPage = await CmsPage.findByIdAndDelete(id);

    // CONDITION 2: Check whether the page existed
    if (!deletedPage) {
      return sendError(res, 404, "CMS page not found");
    }

    return sendSuccess(
      res,
      200,
      "CMS page deleted successfully",
      null
    );

  } catch (error) {
    console.error("Delete CMS page error:", error);

    return sendError(res, 500, "Failed to delete CMS page");
  }
};