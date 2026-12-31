
import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema(
  {
    auth: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auth",
      required: true,
      unique: true
    },

    firstName: {
      type: String,
      required: true,
      trim: true,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
    },

    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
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
      trim: true,
      default: ""
    },

    businessDescription: {
      type: String,
      trim: true,
      default: "",
    },

    businessAddress: {
      type: String,
      trim: true,
       default: "",
    },

    businessLogo: {
      url:{
        type: String,
        default: ""
      },
      publicId: {
        type: String,
        default: ""
      }
    },

    acceptedTerms: {
      type: Boolean,
      required: true,
      default: false,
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
