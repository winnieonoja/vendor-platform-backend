import mongoose from "mongoose";
import Order from "../models/order.model.js";
import { sendSuccess, sendError } from "../utils/response.util.js";
// import Vendor from "../models/vendor.model.js";


// GET MY ORDERS - AUTHENTICATED CUSTOMER
export const getMyOrders = async (req, res) => {
  try {
    // Get the authenticated customer's ID
    const userId = req.user._id;

    // Retrieve only orders belonging to this customer
    const orders = await Order.find({
      user: userId
    }).sort({ createdAt: -1 });

    // Return the customer's order history
    return sendSuccess(
      res,
      200,
      "Orders retrieved successfully",
      orders
    );

  } catch (error) {
    console.error("Get my orders error:", error);

    return sendError(
      res,
      500,
      "Failed to retrieve orders"
    );
  }
};

// GET SINGLE ORDER - AUTHENTICATED CUSTOMER
export const getSingleOrder = async (req, res) => {
  try {
    // Get the order ID from the URL
    const { orderId } = req.params;

    // Get the authenticated customer's ID
    const userId = req.user._id;

    // CONDITION 1:
    // Check whether the order ID is a valid MongoDB ObjectId
    if (!mongoose.isValidObjectId(orderId)) {
      return sendError(
        res,
        400,
        "Invalid order ID"
      );
    }

    // Find the order only if it belongs to this customer
    const order = await Order.findOne({
      _id: orderId,
      user: userId
    });

    // CONDITION 2:
    // Return 404 if the order does not exist
    // or does not belong to the customer
    if (!order) {
      return sendError(
        res,
        404,
        "Order not found"
      );
    }

    return sendSuccess(
      res,
      200,
      "Order retrieved successfully",
      order
    );

  } catch (error) {
    console.error("Get single order error:", error);

    return sendError(
      res,
      500,
      "Failed to retrieve order"
    );
  }
};

// TRACK ORDER - AUTHENTICATED CUSTOMER
export const trackOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const userId = req.user._id;

    // CONDITION 1:
    // Validate the order ID
    if (!mongoose.isValidObjectId(orderId)) {
      return sendError(
        res,
        400,
        "Invalid order ID"
      );
    }

    // Retrieve only the information needed for tracking
    const order = await Order.findOne({
      _id: orderId,
      user: userId
    }).select(
      "orderNumber orderStatus paymentStatus estimatedDeliveryAt fulfilledAt confirmedReceivedAt createdAt"
    );

    // CONDITION 2:
    // Check whether the order exists and belongs to the customer
    if (!order) {
      return sendError(
        res,
        404,
        "Order not found"
      );
    }

    return sendSuccess(
      res,
      200,
      "Order tracking information retrieved successfully",
      order
    );

  } catch (error) {
    console.error("Track order error:", error);

    return sendError(
      res,
      500,
      "Failed to retrieve order tracking information"
    );
  }
};

// GET ALL ORDERS - ADMIN ONLY
export const getAllOrders = async (req, res) => {
  try {
    // Get filtering and pagination values from the URL
    const {
      vendor,
      user,
      orderStatus,
      paymentStatus,
      orderNumber,
      startDate,
      endDate,
      page = 1,
      limit = 10
    } = req.query;

    // CONDITION 1:
    // Validate pagination values
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return sendError(
        res,
        400,
        "Page must be at least 1 and limit must be between 1 and 100"
      );
    }

    // Create an empty object for the search conditions
    const filter = {};

    // CONDITION 2:
    // Filter orders by a particular vendor
    if (vendor !== undefined) {
      if (
        typeof vendor !== "string" ||
        !mongoose.isValidObjectId(vendor)
      ) {
        return sendError(res, 400, "Invalid vendor ID");
      }

      filter.vendor = vendor;
    }

    // CONDITION 3:
    // Filter orders by a particular customer
    if (user !== undefined) {
      if (
        typeof user !== "string" ||
        !mongoose.isValidObjectId(user)
      ) {
        return sendError(res, 400, "Invalid customer ID");
      }

      filter.user = user;
    }

    // CONDITION 4:
    // Filter by order status
    if (orderStatus !== undefined) {
      const allowedStatuses = [
        "pending",
        "processing",
        "fulfilled",
        "cancelled"
      ];

      if (
        typeof orderStatus !== "string" ||
        !allowedStatuses.includes(orderStatus)
      ) {
        return sendError(res, 400, "Invalid order status");
      }

      filter.orderStatus = orderStatus;
    }

    // CONDITION 5:
    // Filter by payment status
    if (paymentStatus !== undefined) {
      const allowedPaymentStatuses = [
        "pending",
        "paid",
        "failed",
        "refunded"
      ];

      if (
        typeof paymentStatus !== "string" ||
        !allowedPaymentStatuses.includes(paymentStatus)
      ) {
        return sendError(res, 400, "Invalid payment status");
      }

      filter.paymentStatus = paymentStatus;
    }

    // CONDITION 6:
    // Search for an order using its order number
    if (orderNumber !== undefined) {
      if (
        typeof orderNumber !== "string" ||
        !orderNumber.trim()
      ) {
        return sendError(res, 400, "Invalid order number");
      }

      filter.orderNumber = orderNumber.trim();
    }

    // CONDITION 7:
    // Validate the requested date range
    const isValidDate = (value) => {
      if (typeof value !== "string") return false;

      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const date = new Date(`${value}T00:00:00.000Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    };

    if (
      (startDate !== undefined && !isValidDate(startDate)) ||
      (endDate !== undefined && !isValidDate(endDate))
    ) {
      return sendError(
        res,
        400,
        "Dates must be valid and use YYYY-MM-DD format"
      );
    }

    // Reject a date range where the start is after the end
    if (startDate && endDate && startDate > endDate) {
      return sendError(
        res,
        400,
        "Start date cannot be after end date"
      );
    }

    // Filter orders by creation date, using UTC days
    if (startDate || endDate) {
      filter.createdAt = {};

      if (startDate) {
        filter.createdAt.$gte = new Date(
          `${startDate}T00:00:00.000Z`
        );
      }

      if (endDate) {
        const nextDay = new Date(
          `${endDate}T00:00:00.000Z`
        );

        nextDay.setUTCDate(nextDay.getUTCDate() + 1);

        filter.createdAt.$lt = nextDay;
      }
    }

    // Calculate the number of orders to skip
    const skip = (pageNumber - 1) * limitNumber;

    // Retrieve matching orders and count all matches
    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),

      Order.countDocuments(filter)
    ]);

    // Return orders with pagination details
    return sendSuccess(
      res,
      200,
      "All orders retrieved successfully",
      {
        orders,
        pagination: {
          totalOrders,
          currentPage: pageNumber,
          totalPages: Math.ceil(totalOrders / limitNumber),
          limit: limitNumber
        }
      }
    );

  } catch (error) {
    console.error("Get all orders error:", error);

    return sendError(
      res,
      500,
      "Failed to retrieve orders"
    );
  }
};

// GET VENDOR ORDERS - VENDOR ONLY
// export const getVendorOrders = async (req, res) => {
//   try {
//     // Get the authenticated account ID
//     const authId = req.user?._id ?? req.user?.id;

//     // CONDITION 1:
//     // Ensure the request has an authenticated account
//     if (!authId) {
//       return sendError(
//         res,
//         401,
//         "Authentication required"
//       );
//     }

//     // Find the store belonging to the authenticated vendor
//     const vendor = await Vendor.findOne({
//       auth: authId
//     });

//     // CONDITION 2:
//     // Check whether the vendor's store exists
//     if (!vendor) {
//       return sendError(
//         res,
//         404,
//         "Vendor store not found"
//       );
//     }

//     // Get filtering and pagination values from the URL
//     const {
//       orderStatus,
//       paymentStatus,
//       orderNumber,
//       page = 1,
//       limit = 10
//     } = req.query;

//     const pageNumber = Number(page);
//     const limitNumber = Number(limit);

//     // CONDITION 3:
//     // Validate pagination values
//     if (
//       !Number.isInteger(pageNumber) ||
//       pageNumber < 1 ||
//       !Number.isInteger(limitNumber) ||
//       limitNumber < 1 ||
//       limitNumber > 100
//     ) {
//       return sendError(
//         res,
//         400,
//         "Invalid pagination values"
//       );
//     }

//     // IMPORTANT:
//     // Always restrict orders to the authenticated vendor
//     const filter = {
//       vendor: vendor._id
//     };

//     // CONDITION 4:
//     // Filter by order status if provided
//     if (orderStatus !== undefined) {
//       const allowedStatuses = [
//         "pending",
//         "processing",
//         "fulfilled",
//         "cancelled"
//       ];

//       if (
//         typeof orderStatus !== "string" ||
//         !allowedStatuses.includes(orderStatus)
//       ) {
//         return sendError(
//           res,
//           400,
//           "Invalid order status"
//         );
//       }

//       filter.orderStatus = orderStatus;
//     }

//     // CONDITION 5:
//     // Filter by payment status if provided
//     if (paymentStatus !== undefined) {
//       const allowedPaymentStatuses = [
//         "pending",
//         "paid",
//         "failed",
//         "refunded"
//       ];

//       if (
//         typeof paymentStatus !== "string" ||
//         !allowedPaymentStatuses.includes(paymentStatus)
//       ) {
//         return sendError(
//           res,
//           400,
//           "Invalid payment status"
//         );
//       }

//       filter.paymentStatus = paymentStatus;
//     }

//     // CONDITION 6:
//     // Search for a specific order number
//     if (orderNumber !== undefined) {
//       if (
//         typeof orderNumber !== "string" ||
//         !orderNumber.trim()
//       ) {
//         return sendError(
//           res,
//           400,
//           "Invalid order number"
//         );
//       }

//       filter.orderNumber = orderNumber.trim();
//     }

//     // Calculate pagination
//     const skip = (pageNumber - 1) * limitNumber;

//     // Retrieve only this vendor's orders
//     const [orders, totalOrders] = await Promise.all([
//       Order.find(filter)
//         .sort({ createdAt: -1 })
//         .skip(skip)
//         .limit(limitNumber),

//       Order.countDocuments(filter)
//     ]);

//     // Return the vendor's orders
//     return sendSuccess(
//       res,
//       200,
//       "Vendor orders retrieved successfully",
//       {
//         orders,
//         pagination: {
//           totalOrders,
//           currentPage: pageNumber,
//           totalPages: Math.ceil(totalOrders / limitNumber),
//           limit: limitNumber
//         }
//       }
//     );

//   } catch (error) {
//     console.error("Get vendor orders error:", error);

//     return sendError(
//       res,
//       500,
//       "Failed to retrieve vendor orders"
//     );
//   }
// };

// CANCEL ORDER - CUSTOMER ONLY
export const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Get the authenticated customer's ID
    const userId = req.user?._id ?? req.user?.id;

    // CONDITION 1:
    // Check whether the customer is authenticated
    if (!userId) {
      return sendError(
        res,
        401,
        "Authentication required"
      );
    }

    // CONDITION 2:
    // Validate the order ID
    if (!mongoose.isValidObjectId(orderId)) {
      return sendError(
        res,
        400,
        "Invalid order ID"
      );
    }

    // Find the order and confirm it belongs to the customer
    const order = await Order.findOne({
      _id: orderId,
      user: userId
    });

    // CONDITION 3:
    // Check whether the order exists
    if (!order) {
      return sendError(
        res,
        404,
        "Order not found"
      );
    }

    // CONDITION 4:
    // Allow cancellation only for eligible unpaid orders
    if (
      order.orderStatus !== "pending" ||
      !["pending", "failed"].includes(order.paymentStatus) ||
      order.escrowStatus !== "pending" ||
      order.disputeStatus !== "none"
    ) {
      return sendError(
        res,
        409,
        "This order cannot be cancelled"
      );
    }

    // Update the order status only if it is still eligible
    const cancelledOrder = await Order.findOneAndUpdate(
      {
        _id: orderId,
        user: userId,
        orderStatus: "pending",
        paymentStatus: { $in: ["pending", "failed"] },
        escrowStatus: "pending",
        disputeStatus: "none"
      },
      {
        $set: {
          orderStatus: "cancelled"
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    // CONDITION 5:
    // Handle an order whose status changed during this request
    if (!cancelledOrder) {
      return sendError(
        res,
        409,
        "Order status has changed. Please try again"
      );
    }

    return sendSuccess(
      res,
      200,
      "Order cancelled successfully",
      cancelledOrder
    );

  } catch (error) {
    console.error("Cancel order error:", error);

    return sendError(
      res,
      500,
      "Failed to cancel order"
    );
  }
};


// CONFIRM ORDER RECEIVED - CUSTOMER ONLY
export const confirmOrderReceived = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Get the authenticated customer's ID
    const userId = req.user?._id ?? req.user?.id;

    // CONDITION 1:
    // Ensure the customer is authenticated
    if (!userId) {
      return sendError(
        res,
        401,
        "Authentication required"
      );
    }

    // CONDITION 2:
    // Validate the order ID
    if (!mongoose.isValidObjectId(orderId)) {
      return sendError(
        res,
        400,
        "Invalid order ID"
      );
    }

    // Find the customer's order
    const order = await Order.findOne({
      _id: orderId,
      user: userId
    });

    // CONDITION 3:
    // Check whether the order exists
    if (!order) {
      return sendError(
        res,
        404,
        "Order not found"
      );
    }

    // CONDITION 4:
    // The order must be fulfilled and paid
    if (
      order.orderStatus !== "fulfilled" ||
      order.paymentStatus !== "paid"
    ) {
      return sendError(
        res,
        409,
        "Only paid and fulfilled orders can be confirmed"
      );
    }

    // CONDITION 5:
    // Prevent confirming the same order twice
    if (order.confirmedReceivedAt) {
      return sendError(
        res,
        409,
        "Order receipt has already been confirmed"
      );
    }

    // CONDITION 6:
    // Do not confirm receipt while a dispute is open
    if (order.disputeStatus === "open") {
      return sendError(
        res,
        409,
        "Order receipt cannot be confirmed during an active dispute"
      );
    }

    // Record the customer's confirmation date
    const confirmedOrder = await Order.findOneAndUpdate(
      {
        _id: orderId,
        user: userId,
        orderStatus: "fulfilled",
        paymentStatus: "paid",
        confirmedReceivedAt: null,
        disputeStatus: { $ne: "open" }
      },
      {
        $set: {
          confirmedReceivedAt: new Date()
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    // CONDITION 7:
    // Handle an order that changed before confirmation was saved
    if (!confirmedOrder) {
      return sendError(
        res,
        409,
        "Order status has changed. Please try again"
      );
    }

    return sendSuccess(
      res,
      200,
      "Order receipt confirmed successfully",
      confirmedOrder
    );

  } catch (error) {
    console.error("Confirm order received error:", error);

    return sendError(
      res,
      500,
      "Failed to confirm order receipt"
    );
  }
};

// UPDATE ORDER STATUS - VENDOR ONLY
export const updateOrderStatus = async (req, res) => {
  try {
    // Get the order ID from the URL
    const { orderId } = req.params;

    // Get the new status from the request body
    const { orderStatus } = req.body;

    // Get the vendor ID from trusted authentication middleware
    const vendorId = req.vendor?._id;

    // CONDITION 1:
    // Ensure the authenticated account has a vendor profile
    if (!vendorId) {
      return sendError(
        res,
        403,
        "Vendor access required"
      );
    }

    // CONDITION 2:
    // Check whether the order ID is valid
    if (!mongoose.isValidObjectId(orderId)) {
      return sendError(
        res,
        400,
        "Invalid order ID"
      );
    }

    // Define the status that must come before each new status
    const allowedTransitions = {
      processing: "pending",
      fulfilled: "processing"
    };

    // CONDITION 3:
    // Reject unsupported order statuses
    if (!Object.hasOwn(allowedTransitions, orderStatus)) {
      return sendError(
        res,
        400,
        "Order status must be processing or fulfilled"
      );
    }

    // Determine the required current status
    const previousStatus = allowedTransitions[orderStatus];

    // Prepare the information to update
    const updateData = {
      orderStatus
    };

    // CONDITION 4:
    // Record the fulfillment date when an order is fulfilled
    if (orderStatus === "fulfilled") {
      updateData.fulfilledAt = new Date();
    }

    // Update only if the order belongs to this vendor,
    // has the required previous status, has been paid,
    // and has no open dispute
    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: orderId,
        vendor: vendorId,
        orderStatus: previousStatus,
        paymentStatus: "paid",
        disputeStatus: { $ne: "open" }
      },
      {
        $set: updateData
      },
      {
        new: true,
        runValidators: true
      }
    );

    // CONDITION 5:
    // Handle an order that could not be updated
    if (!updatedOrder) {

      // Check whether the order belongs to this vendor
      const orderExists = await Order.exists({
        _id: orderId,
        vendor: vendorId
      });

      // Return 404 if the order was not found for this vendor
      if (!orderExists) {
        return sendError(
          res,
          404,
          "Order not found"
        );
      }

      // The order exists, but does not meet the update conditions
      return sendError(
        res,
        409,
        "Order cannot be updated to the requested status"
      );
    }

    // Return the updated order
    return sendSuccess(
      res,
      200,
      "Order status updated successfully",
      updatedOrder
    );

  } catch (error) {
    console.error("Update order status error:", error);

    return sendError(
      res,
      500,
      "Failed to update order status"
    );
  }
};