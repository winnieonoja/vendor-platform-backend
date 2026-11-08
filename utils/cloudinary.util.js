import cloudinary from "../config/cloudinary.js";
import { fileTypeFromBuffer } from "file-type";

// Allowed file formats
const allowedTypes = {
  image: ["image/jpeg", "image/png", "image/webp"],
  video: ["video/mp4", "video/quicktime", "video/webm"],
};

// Upload image or video
export const uploadToCloudinary = async (file, resourceType) => {
  if (!file || !file.buffer) {
    const error = new Error("No file provided");
    error.statusCode = 400;
    throw error;
  }

  if (!allowedTypes[resourceType]) {
    const error = new Error("Invalid resource type");
    error.statusCode = 400;
    throw error;
  }

  // Check the actual file format
  const detectedType = await fileTypeFromBuffer(file.buffer);

  if (
    !detectedType ||
    !allowedTypes[resourceType].includes(detectedType.mime) ||
    detectedType.mime !== file.mimetype
  ) {
    const error = new Error("Unsupported file format");
    error.statusCode = 415;
    throw error;
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: resourceType,
        folder: "social-commerce",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result) {
          return reject(new Error("Cloudinary upload failed"));
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
        });
      }
    );

    uploadStream.end(file.buffer);
  });
};

// Delete image or video
export const deleteFromCloudinary = async (
  publicId,
  resourceType = "image"
) => {
  if (!publicId) {
    const error = new Error("Public ID is required");
    error.statusCode = 400;
    throw error;
  }

  if (!allowedTypes[resourceType]) {
    const error = new Error("Invalid resource type");
    error.statusCode = 400;
    throw error;
  }

  return await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
  });
};