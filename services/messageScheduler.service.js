const ScheduledMessage = require("../models/scheduledMessage.model");
const Message = require("../models/message.model");

let schedulerInterval = null;
let isProcessing = false;

const processScheduledMessages = async () => {
  // Prevent overlapping scheduler executions.
  if (isProcessing) return;

  isProcessing = true;

  try {
    while (true) {
      // Atomically claim one due message.
      const scheduledMessage = await ScheduledMessage.findOneAndUpdate(
        {
          status: "PENDING",
          scheduledAt: { $lte: new Date() },
        },
        {
          $set: { status: "PROCESSING" },
        },
        {
          returnDocument: "after",
          sort: { scheduledAt: 1 },
        },
      );

      // No more due messages.
      if (!scheduledMessage) break;

      try {
        // Create the actual message.
        // Upsert prevents duplicate messages if processing is retried.
        await Message.updateOne(
          { scheduledMessageId: scheduledMessage._id },
          {
            $setOnInsert: {
              message: scheduledMessage.message,
              scheduledMessageId: scheduledMessage._id,
              sentAt: new Date(),
            },
          },
          { upsert: true },
        );

        // Mark the scheduled job as completed.
        await ScheduledMessage.updateOne(
          { _id: scheduledMessage._id },
          {
            $set: {
              status: "COMPLETED",
              processedAt: new Date(),
              error: null,
            },
          },
        );

        console.log(`Scheduled message processed: ${scheduledMessage._id}`);
      } catch (error) {
        console.error("Scheduled message processing failed:", error);

        await ScheduledMessage.updateOne(
          { _id: scheduledMessage._id },
          {
            $set: {
              status: "FAILED",
              error: error.message,
            },
          },
        );
      }
    }
  } catch (error) {
    console.error("Message scheduler error:", error);
  } finally {
    isProcessing = false;
  }
};

const startMessageScheduler = async () => {
  if (schedulerInterval) return;

  // Recover jobs left PROCESSING after an unexpected server shutdown.
  await ScheduledMessage.updateMany(
    { status: "PROCESSING" },
    { $set: { status: "PENDING" } },
  );

  console.log("Message scheduler started");

  // Check immediately, then every 5 seconds.
  await processScheduledMessages();

  schedulerInterval = setInterval(processScheduledMessages, 5000);
};

const stopMessageScheduler = () => {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
  }
};

module.exports = {
  startMessageScheduler,
  stopMessageScheduler,
};
