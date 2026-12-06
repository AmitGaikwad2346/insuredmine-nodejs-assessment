const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
    },

    scheduledMessageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ScheduledMessage",
      required: [true, "Scheduled message reference is required"],
      unique: true,
    },

    sentAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

const Message = mongoose.model("Message", messageSchema);

module.exports = Message;
