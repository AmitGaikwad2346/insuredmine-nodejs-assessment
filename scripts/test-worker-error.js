const path = require("path");
const { runImportWorker } = require("../services/worker.service");

const testWorkerError = async () => {
  try {
    console.log("Starting worker with an invalid file path...");

    const filePath = path.resolve(
      __dirname,
      "../uploads/non-existing-file.csv",
    );

    await runImportWorker(filePath, "non-existing-file.csv");

    console.log("Unexpected success!");
    process.exitCode = 1;
  } catch (error) {
    console.log("\nWorker error handled successfully:");
    console.log(error.message);
  }
};

testWorkerError();
