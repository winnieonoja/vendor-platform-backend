
import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    businessName: {
      type: String,
      required: true,
      trim: true,
    },

    businessEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
    },

    businessPhone: {
      type: String,
      required: true,
      trim: true,
    },

    businessDescription: {
      type: String,
      trim: true,
      default: "",
    },

    businessAddress: {
      type: String,
      required: true,
      trim: true,
    },

    businessLogo: {
      type: String,
      default: "",
    },

    acceptedTerms: {
      type: Boolean,
      required: true,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    shopLink: {
     type: String,
     unique: true,
     sparse: true,
     trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Vendor = mongoose.model("Vendor", vendorSchema);

export default Vendor;
