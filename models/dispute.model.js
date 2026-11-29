import mongoose from "mongoose";

// Schema for evidence uploaded by the customer
const evidenceSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true
    },

    publicId: {
      type: String,
      required: true
    }
  },
  {
    _id: false
  }
);

// Schema for replies submitted by the vendor
const vendorReplySchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: true,
      trim: true
    },

    repliedAt: {
      type: Date,
      default: Date.now
    }
  }
);

// Main Dispute Schema
const disputeSchema = new mongoose.Schema(
  {
    // Order associated with the dispute
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true
    },

    // Customer who raised the dispute
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Vendor associated with the disputed order
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true
    },

    // Reason for raising the dispute
    reason: {
      type: String,
      required: true,
      trim: true
    },

    // Detailed explanation of the complaint
    description: {
      type: String,
      required: true,
      trim: true
    },

    // Supporting images stored on Cloudinary
    evidence: {
      type: [evidenceSchema],
      default: []
    },

    // Replies submitted by the vendor
    vendorReplies: {
      type: [vendorReplySchema],
      default: []
    },

    // Current dispute status
    status: {
      type: String,
      enum: ["open", "resolved"],
      default: "open"
    },

    // Administrator's explanation of the resolution
    resolution: {
      type: String,
      trim: true,
      default: null
    },

    // Administrator who resolved the dispute
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    // Date the dispute was resolved
    resolvedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Improve queries for customer disputes
disputeSchema.index({ user: 1, createdAt: -1 });

// Improve queries for vendor disputes
disputeSchema.index({ vendor: 1, createdAt: -1 });

// Improve admin filtering by dispute status
disputeSchema.index({ status: 1, createdAt: -1 });

// Create the Dispute model
const Dispute = mongoose.model("Dispute", disputeSchema);

export default Dispute;