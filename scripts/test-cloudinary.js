import "dotenv/config";
import { readFile } from "node:fs/promises";
import { fileTypeFromBuffer } from "file-type";

import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/cloudinary.util.js";

const testCloudinary = async () => {
  try {
    const filePath = process.argv[2];

    if (!filePath) {
      throw new Error("Please provide a file path");
    }

    // Read the test file
    const buffer = await readFile(filePath);

    // Detect the actual file type
    const detectedType = await fileTypeFromBuffer(buffer);

    if (!detectedType) {
      throw new Error("Unable to detect file type");
    }

    // Determine whether the file is an image or video
    const resourceType = detectedType.mime.startsWith("image/")
      ? "image"
      : "video";

    const file = {
      buffer,
      mimetype: detectedType.mime,
    };

    // Upload the file
    const result = await uploadToCloudinary(file, resourceType);

    console.log("Upload successful:", result);

    // Delete the uploaded file
    const deleted = await deleteFromCloudinary(
      result.publicId,
      result.resourceType
    );

    console.log("Deletion result:", deleted.result);
  } catch (error) {
    console.error("Cloudinary test failed:", error.message);
    process.exitCode = 1;
  }
};

testCloudinary();