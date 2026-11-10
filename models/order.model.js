import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true
    },

    checkoutLink: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CheckoutLink",
      default: null
    },

    customer: {
      fullName: {
        type: String,
        required: true,
        trim: true
      },

      email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
      },

      phone: {
        type: String,
        required: true,
        trim: true
      }
    },

    items: {
      type: [
        {
          product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
          },

          productName: {
            type: String,
            required: true,
            trim: true
          },

          productType: {
            type: String,
            enum: ["physical", "digital"],
            required: true
          },

          quantity: {
            type: Number,
            required: true,
            min: 1,
            validate: {
              validator: Number.isInteger,
              message: "Quantity must be a whole number"
            }
          },

          unitPrice: {
            type: Number,
            required: true,
            min: 0
          }
        }
      ],
      validate: {
        validator: function (items) {
          return items.length > 0;
        },
        message: "An order must contain at least one product"
      }
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0
    },

    discountAmount: {
      type: Number,
      default: 0,
      min: 0
    },

    shippingFee: {
      type: Number,
      default: 0,
      min: 0
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },

    currency: {
      type: String,
      default: "NGN"
    },

    deliveryAddress: {
      street: {
        type: String,
        trim: true
      },

      city: {
        type: String,
        trim: true
      },

      state: {
        type: String,
        trim: true
      },

      country: {
        type: String,
        trim: true
      }
    },

    estimatedDeliveryAt: {
      type: Date
    },

    orderStatus: {
      type: String,
      enum: [
        "pending",
        "processing",
        "fulfilled",
        "cancelled"
      ],
      default: "pending"
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "paid",
        "failed",
        "refunded"
      ],
      default: "pending"
    },

    paymentProvider: {
      type: String,
      enum: ["paystack", "flutterwave"],
      default: null
    },

    paymentReference: {
      type: String,
      trim: true
    },

    escrowStatus: {
      type: String,
      enum: [
        "pending",
        "held",
        "released",
        "refunded"
      ],
      default: "pending"
    },

    disputeStatus: {
      type: String,
      enum: ["none", "open", "resolved"],
      default: "none"
    },

    paidAt: {
      type: Date
    },

    fulfilledAt: {
      type: Date
    },

    confirmedReceivedAt: {
      type: Date
    },

    escrowReleasedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

orderSchema.index({ vendor: 1, createdAt: -1 });

orderSchema.index({ user: 1, createdAt: -1 });

orderSchema.index({ "customer.email": 1 });

const Order = mongoose.model("Order", orderSchema);

export default Order;