require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const mongoose = require("mongoose");

const { startCpuMonitor } = require("./monitoring/cpuMonitor");
const {
  startMessageScheduler,
  stopMessageScheduler,
} = require("./services/messageScheduler.service");

const PORT = process.env.PORT || 3000;
const CPU_THRESHOLD = Number(process.env.CPU_THRESHOLD) || 70;

const startServer = async () => {
  try {
    // Connect to MongoDB before starting the application.
    await connectDB();

    // Start the scheduled-message processor.
    await startMessageScheduler();

    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);

      // Monitor CPU usage and restart through PM2 if the threshold is reached.
      startCpuMonitor({
        threshold: CPU_THRESHOLD,
        intervalMs: 5000,
        consecutiveReadings: 3,

        onThresholdReached: () => {
          console.error("Initiating graceful shutdown...");

          stopMessageScheduler();

          server.close(async () => {
            try {
              await mongoose.disconnect();
              console.log("MongoDB disconnected");
            } catch (error) {
              console.error("MongoDB disconnect error:", error.message);
            }

            process.exit(1);
          });

          // Force shutdown if graceful shutdown takes too long.
          setTimeout(() => {
            console.error("Graceful shutdown timed out");
            process.exit(1);
          }, 10000).unref();
        },
      });
    });
  } catch (error) {
    console.error("Application startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
