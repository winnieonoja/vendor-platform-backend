import mongoose from "mongoose";

const cmsPageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    content: {
      type: String,
      required: true,
      trim: true
    },

    isPublished: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

const CmsPage = mongoose.model("CmsPage", cmsPageSchema);

export default CmsPage;