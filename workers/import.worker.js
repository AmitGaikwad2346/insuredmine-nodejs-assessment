const { parentPort, workerData } = require("worker_threads");

const { processImportFile } = require("../services/importPipeline.service");

const startImport = async () => {
  try {
    const { filePath, originalFileName } = workerData;

    if (!filePath) {
      throw new Error("File path is required");
    }

    if (!originalFileName) {
      throw new Error("Original file name is required");
    }

    const result = await processImportFile(filePath, originalFileName);

    parentPort.postMessage({
      success: true,
      data: result,
    });
  } catch (error) {
    parentPort.postMessage({
      success: false,
      error: error.message,
    });
  }
};

startImport();
