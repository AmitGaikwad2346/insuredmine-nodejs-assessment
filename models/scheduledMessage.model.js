const mongoose = require("mongoose");

const scheduledMessageSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
    },

    scheduledAt: {
      type: Date,
      required: [true, "Scheduled date and time are required"],
    },

    status: {
      type: String,
      enum: ["PENDING", "PROCESSING", "COMPLETED", "FAILED"],
      default: "PENDING",
    },

    processedAt: {
      type: Date,
      default: null,
    },

    error: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Scheduler finds pending messages by status and scheduled time.
scheduledMessageSchema.index({ status: 1, scheduledAt: 1 });

const ScheduledMessage = mongoose.model(
  "ScheduledMessage",
  scheduledMessageSchema,
);

module.exports = ScheduledMessage;
