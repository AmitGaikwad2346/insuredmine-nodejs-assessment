const { Worker } = require("worker_threads");
const path = require("path");

const runImportWorker = (filePath, originalFileName) => {
  return new Promise((resolve, reject) => {
    try {
      if (!filePath) {
        return reject(new Error("File path is required"));
      }

      if (!originalFileName) {
        return reject(new Error("Original file name is required"));
      }

      // Resolve absolute paths
      const absoluteFilePath = path.resolve(filePath);

      // Locate worker file
      const workerPath = path.join(__dirname, "../workers/import.worker.js");

      // Create Worker Thread
      const worker = new Worker(workerPath, {
        workerData: {
          filePath: absoluteFilePath,
          originalFileName,
        },
      });

      let settled = false;

      const resolveOnce = (result) => {
        if (settled) return;

        settled = true;
        resolve(result);
      };

      const rejectOnce = (error) => {
        if (settled) return;

        settled = true;
        reject(error);
      };

      // Receive result from Worker
      worker.on("message", (message) => {
        if (!message.success) {
          return rejectOnce(new Error(message.error || "Import worker failed"));
        }

        resolveOnce(message.data);
      });

      // Handle Worker errors
      worker.once("error", (error) => {
        rejectOnce(error);
      });

      // Handle Worker exit
      worker.once("exit", (code) => {
        if (code !== 0) {
          rejectOnce(new Error(`Import worker stopped with exit code ${code}`));
        } else if (!settled) {
          rejectOnce(
            new Error("Import worker exited without returning a result"),
          );
        }
      });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  runImportWorker,
};
