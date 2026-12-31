import Category from "../models/category.model.js";
import {
  sendSuccess,
  sendError,
} from "../utils/response.util.js";

// CREATE CATEGORY
export const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    const category = await Category.create({
      vendor: req.vendor._id,
      name,
      description,
    });

    return sendSuccess(
      res,
      201,
      "Category created successfully",
      category
    );

  } catch (error) {
    console.error("Create category error:", error);

    if (error.code === 11000) {
      return sendError(res, 409, "Category already exists");
    }

    return sendError(res, 500, "Failed to create category");
  }
};


// GET MY CATEGORIES
export const getMyCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      vendor: req.vendor._id,
    }).sort({ createdAt: -1 });

    return sendSuccess(
      res,
      200,
      "Categories retrieved successfully",
      categories
    );

  } catch (error) {
    console.error("Get categories error:", error);

    return sendError(res, 500, "Failed to retrieve categories");
  }
};


// GET CATEGORY BY ID
export const getCategoryById = async (req, res) => {
  try {
    const { categoryId } = req.params;

    const category = await Category.findOne({
      _id: categoryId,
      vendor: req.vendor._id,
    });

    if (!category) {
      return sendError(res, 404, "Category not found");
    }

    return sendSuccess(
      res,
      200,
      "Category retrieved successfully",
      category
    );

  } catch (error) {
    console.error("Get category error:", error);

    return sendError(res, 500, "Failed to retrieve category");
  }
};


// UPDATE CATEGORY
export const updateCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { name, description } = req.body ?? {};

    const updateFields = {};

    if (name !== undefined)
      updateFields.name = name;

    if (description !== undefined)
      updateFields.description = description;

    if (Object.keys(updateFields).length === 0) {
      return sendError(
        res,
        400,
        "Please provide at least one field to update"
      );
    }

    const category = await Category.findOneAndUpdate(
      {
        _id: categoryId,
        vendor: req.vendor._id,
      },
      { $set: updateFields },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!category) {
      return sendError(res, 404, "Category not found");
    }

    return sendSuccess(
      res,
      200,
      "Category updated successfully",
      category
    );

  } catch (error) {
    console.error("Update category error:", error);

    if (error.code === 11000) {
      return sendError(res, 409, "Category already exists");
    }

    return sendError(res, 500, "Failed to update category");
  }
};


// DELETE CATEGORY
export const deleteCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    const category = await Category.findOneAndDelete({
      _id: categoryId,
      vendor: req.vendor._id,
    });

    if (!category) {
      return sendError(res, 404, "Category not found");
    }

    return sendSuccess(
      res,
      200,
      "Category deleted successfully"
    );

  } catch (error) {
    console.error("Delete category error:", error);

    return sendError(res, 500, "Failed to delete category");
  }
};