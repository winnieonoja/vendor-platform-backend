import mongoose from "mongoose";
import Dispute from "../models/dispute.model.js";
import Order from "../models/order.model.js";
import { sendSuccess, sendError } from "../utils/response.util.js";


// CREATE DISPUTE - CUSTOMER ONLY
export const createDispute = async (req, res) => {
  let session;

  try {
    // Get information submitted by the customer
    const { orderId, reason, description } = req.body;

    // Get the authenticated customer's ID
    const userId = req.user?._id ?? req.user?.id;

    // CONDITION 1: Customer must be authenticated
    if (!userId) {
      return sendError(res, 401, "Authentication required");
    }

    // CONDITION 2: Validate the order ID
    if (!mongoose.isValidObjectId(orderId)) {
      return sendError(res, 400, "Invalid order ID");
    }

    // CONDITION 3: Validate the dispute reason
    if (
      typeof reason !== "string" ||
      !reason.trim()
    ) {
      return sendError(res, 400, "Dispute reason is required");
    }

    // CONDITION 4: Validate the dispute description
    if (
      typeof description !== "string" ||
      !description.trim()
    ) {
      return sendError(res, 400, "Dispute description is required");
    }

    // Start a database transaction
    // Both the Order and Dispute must be updated successfully
    session = await mongoose.startSession();

    let dispute;

    await session.withTransaction(async () => {

      // CONDITION 5:
      // Find the customer's order and mark its dispute as open
      // Only paid, non-cancelled orders without an existing dispute qualify
      const order = await Order.findOneAndUpdate(
        {
          _id: orderId,
          user: userId,
          paymentStatus: "paid",
          orderStatus: { $ne: "cancelled" },
          disputeStatus: "none"
        },
        {
          $set: {
            disputeStatus: "open"
          }
        },
        {
          new: true,
          session
        }
      );

      // CONDITION 6:
      // Reject orders that do not meet the requirements
      if (!order) {
        const error = new Error(
          "Order not found or not eligible for a dispute"
        );

        error.statusCode = 409;
        throw error;
      }

      // Create the dispute using trusted information from the order
      const createdDisputes = await Dispute.create(
        [
          {
            order: order._id,
            user: order.user,
            vendor: order.vendor,
            reason: reason.trim(),
            description: description.trim()
          }
        ],
        { session }
      );

      dispute = createdDisputes[0];
    });

    return sendSuccess(
      res,
      201,
      "Dispute created successfully",
      dispute
    );

  } catch (error) {
    console.error("Create dispute error:", error);

    // CONDITION 7: Prevent duplicate disputes for one order
    if (error.code === 11000) {
      return sendError(
        res,
        409,
        "A dispute already exists for this order"
      );
    }

    // Handle an order that is not eligible for a dispute
    if (error.statusCode === 409) {
      return sendError(res, 409, error.message);
    }

    return sendError(
      res,
      500,
      "Failed to create dispute"
    );

  } finally {
    // Close the database session
    if (session) {
      await session.endSession();
    }
  }
};

// GET MY DISPUTES - CUSTOMER ONLY
export const getMyDisputes = async (req, res) => {
  try {
    // Get the authenticated customer's ID
    const userId = req.user?._id ?? req.user?.id;

    // CONDITION 1: Ensure customer is authenticated
    if (!userId) {
      return sendError(
        res,
        401,
        "Authentication required"
      );
    }

    // Retrieve only disputes belonging to this customer
    const disputes = await Dispute.find({
      user: userId
    }).sort({ createdAt: -1 });

    return sendSuccess(
      res,
      200,
      "Disputes retrieved successfully",
      disputes
    );

  } catch (error) {
    console.error("Get my disputes error:", error);

    return sendError(
      res,
      500,
      "Failed to retrieve disputes"
    );
  }
};

// GET VENDOR DISPUTES - VENDOR ONLY
export const getVendorDisputes = async (req, res) => {
  try {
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

    // Get filtering and pagination values from the URL
    const {
      status,
      page = 1,
      limit = 10
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    // CONDITION 2:
    // Validate pagination values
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
        "Invalid pagination values"
      );
    }

    // IMPORTANT:
    // Only retrieve disputes belonging to this vendor
    const filter = {
      vendor: vendorId
    };

    // CONDITION 3:
    // Validate and apply the dispute status filter
    if (status !== undefined) {
      const allowedStatuses = ["open", "resolved"];

      if (
        typeof status !== "string" ||
        !allowedStatuses.includes(status)
      ) {
        return sendError(
          res,
          400,
          "Invalid dispute status"
        );
      }

      filter.status = status;
    }

    // Calculate the number of records to skip
    const skip = (pageNumber - 1) * limitNumber;

    // Retrieve disputes belonging to the vendor
    const [disputes, totalDisputes] = await Promise.all([
      Dispute.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),

      Dispute.countDocuments(filter)
    ]);

    // Return the vendor's disputes
    return sendSuccess(
      res,
      200,
      "Vendor disputes retrieved successfully",
      {
        disputes,
        pagination: {
          totalDisputes,
          currentPage: pageNumber,
          totalPages: Math.ceil(totalDisputes / limitNumber),
          limit: limitNumber
        }
      }
    );

  } catch (error) {
    console.error("Get vendor disputes error:", error);

    return sendError(
      res,
      500,
      "Failed to retrieve vendor disputes"
    );
  }
};

// REPLY TO DISPUTE - VENDOR ONLY
export const replyToDispute = async (req, res) => {
  try {
    // Get the dispute ID from the URL
    const { disputeId } = req.params;

    // Get the vendor's reply from the request body
    const { message } = req.body;

    // Get the authenticated vendor's ID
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
    // Validate the dispute ID
    if (!mongoose.isValidObjectId(disputeId)) {
      return sendError(
        res,
        400,
        "Invalid dispute ID"
      );
    }

    // CONDITION 3:
    // Ensure the vendor provided a valid reply
    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return sendError(
        res,
        400,
        "Reply message is required"
      );
    }

    // CONDITION 4:
    // Prevent excessively long replies
    if (message.trim().length > 2000) {
      return sendError(
        res,
        400,
        "Reply cannot exceed 2000 characters"
      );
    }

    // Save the reply only if:
    // 1. The dispute belongs to this vendor
    // 2. The dispute is still open
    const updatedDispute = await Dispute.findOneAndUpdate(
      {
        _id: disputeId,
        vendor: vendorId,
        status: "open"
      },
      {
        $push: {
          vendorReplies: {
            message: message.trim(),
            repliedAt: new Date()
          }
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    // CONDITION 5:
    // Handle disputes that could not be updated
    if (!updatedDispute) {

      // Check whether this vendor owns the dispute
      const disputeExists = await Dispute.exists({
        _id: disputeId,
        vendor: vendorId
      });

      // Return 404 if the dispute is not found for this vendor
      if (!disputeExists) {
        return sendError(
          res,
          404,
          "Dispute not found"
        );
      }

      // The dispute belongs to this vendor but is no longer open
      return sendError(
        res,
        409,
        "Cannot reply to a resolved dispute"
      );
    }

    // Return the updated dispute
    return sendSuccess(
      res,
      200,
      "Dispute reply submitted successfully",
      updatedDispute
    );

  } catch (error) {
    console.error("Reply to dispute error:", error);

    return sendError(
      res,
      500,
      "Failed to submit dispute reply"
    );
  }
};

// GET OPEN DISPUTES COUNT - ADMIN ONLY
export const getOpenDisputesCount = async (req, res) => {
  try {
    // Count disputes that have not been resolved
    const openDisputes = await Dispute.countDocuments({
      status: "open"
    });

    // Return the number of unresolved disputes
    return sendSuccess(
      res,
      200,
      "Open disputes count retrieved successfully",
      { openDisputes }
    );

  } catch (error) {
    console.error("Get open disputes count error:", error);

    return sendError(
      res,
      500,
      "Failed to retrieve open disputes count"
    );
  }
};

// GET TOTAL DISPUTES - ADMIN ONLY
export const getTotalDisputes = async (req, res) => {
  try {
    // Count all disputes regardless of their status
    const totalDisputes = await Dispute.countDocuments();

    return sendSuccess(
      res,
      200,
      "Total disputes retrieved successfully",
      { totalDisputes }
    );

  } catch (error) {
    console.error("Get total disputes error:", error);

    return sendError(
      res,
      500,
      "Failed to retrieve total disputes"
    );
  }
};

// GET RESOLVED DISPUTES COUNT - ADMIN ONLY
export const getResolvedDisputesCount = async (req, res) => {
  try {
    // Count disputes that administrators have resolved
    const resolvedDisputes = await Dispute.countDocuments({
      status: "resolved"
    });

    return sendSuccess(
      res,
      200,
      "Resolved disputes count retrieved successfully",
      { resolvedDisputes }
    );

  } catch (error) {
    console.error("Get resolved disputes count error:", error);

    return sendError(
      res,
      500,
      "Failed to retrieve resolved disputes count"
    );
  }
};