import multer from "multer";

// Store uploaded files temporarily in memory
const storage = multer.memoryStorage();

// Allowed image formats
const imageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// Allowed video formats
const videoTypes = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
];

// Reusable file type filter
const fileFilter = (allowedTypes) => {
  return (req, file, cb) => {
    if (!allowedTypes.includes(file.mimetype)) {
      const error = new Error("Unsupported file type");
      error.statusCode = 415;

      return cb(error);
    }

    cb(null, true);
  };
};

// Image upload middleware
export const uploadImage = multer({
  storage,
  fileFilter: fileFilter(imageTypes),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});

// Video upload middleware
export const uploadVideo = multer({
  storage,
  fileFilter: fileFilter(videoTypes),
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 2,
  },
});