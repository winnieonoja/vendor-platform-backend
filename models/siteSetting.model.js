import mongoose from "mongoose";

const siteSettingSchema = new mongoose.Schema(
  {
    siteName: {
      type: String,
      required: true,
      trim: true
    },

    baseUrl: {
      type: String,
      required: true,
      trim: true
    },

    logo: {
      url: {
        type: String
      },

      publicId: {
        type: String
      }
    },

    favicon: {
      url: {
        type: String
      },

      publicId: {
        type: String
      }
    }
  },
  {
    timestamps: true
  }
);

const SiteSetting = mongoose.model(
  "SiteSetting",
  siteSettingSchema
);

export default SiteSetting;