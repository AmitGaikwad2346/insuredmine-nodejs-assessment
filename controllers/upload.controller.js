const fs = require("fs/promises");
const path = require("path");

const { runImportWorker } = require("../services/worker.service");
const {
  resolveSupportingEntities,
} = require("../services/entityResolution.service");
const { insertPolicies } = require("../services/policyImport.service");

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const ALLOWED_FILE_TYPES = {
  ".csv": [
    "text/csv",
    "application/csv",
    "application/vnd.ms-excel",
    "text/plain",
    "application/octet-stream",
  ],
  ".xlsx": [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
};

const uploadFile = async (req, res, next) => {
  const tempFilePaths = [];

  try {
    const file = req.files?.file;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a file",
      });
    }

    // Reject multiple files and clean up their temporary files.
    if (Array.isArray(file)) {
      file.forEach((item) => {
        if (item.tempFilePath) {
          tempFilePaths.push(item.tempFilePath);
        }
      });

      return res.status(400).json({
        success: false,
        message: "Please upload only one file at a time",
      });
    }

    if (file.tempFilePath) {
      tempFilePaths.push(file.tempFilePath);
    }

    if (file.size === 0) {
      return res.status(400).json({
        success: false,
        message: "Uploaded file is empty",
      });
    }

    if (file.truncated || file.size > MAX_FILE_SIZE) {
      return res.status(413).json({
        success: false,
        message: "File size must not exceed 20 MB",
      });
    }

    const extension = path.extname(file.name).toLowerCase();

    if (!Object.prototype.hasOwnProperty.call(ALLOWED_FILE_TYPES, extension)) {
      return res.status(400).json({
        success: false,
        message: "Only CSV and XLSX files are allowed",
      });
    }

    const allowedMimeTypes = ALLOWED_FILE_TYPES[extension];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: "File content type does not match the allowed format",
      });
    }

    if (!file.tempFilePath) {
      throw new Error("Temporary file path is missing");
    }

    // Parse and validate the uploaded file inside a Worker Thread.
    const importResult = await runImportWorker(file.tempFilePath, file.name);

    // Resolve Agent, Carrier, LOB, User Account and User references.
    const entityResult = await resolveSupportingEntities(
      importResult.validRows,
    );

    // Insert policies for successfully resolved rows.
    const policyResult = await insertPolicies({
      resolvedRows: entityResult.resolvedRows,
      agentMap: entityResult.agentMap,
      carrierMap: entityResult.carrierMap,
      lobMap: entityResult.lobMap,
      userAccountMap: entityResult.userAccountMap,
      userMap: entityResult.userMap,
    });

    // Combine validation and processing errors from all stages.
    const allErrors = [
      ...importResult.invalidRows,
      ...entityResult.invalidRows,
      ...policyResult.invalidRows,
    ];

    const totalRows =
      importResult.summary?.totalRows ??
      importResult.totalRows ??
      importResult.validRows.length + importResult.invalidRows.length;

    return res.status(200).json({
      success: true,
      message: "File processing completed",
      data: {
        fileName: path.basename(file.name),
        totalRows,
        validRows: importResult.validRows.length,
        invalidRows: allErrors.length,
        resolvedRows: entityResult.resolvedRows.length,
        attemptedPolicies: policyResult.attemptedPolicies,
        insertedPolicies: policyResult.insertedPolicies,
        existingPolicies: policyResult.existingPolicies,
        errors: allErrors.slice(0, 50),
      },
    });
  } catch (error) {
    next(error);
  } finally {
    // Always remove uploaded temporary files after processing.
    for (const tempFilePath of tempFilePaths) {
      try {
        await fs.unlink(tempFilePath);
      } catch (cleanupError) {
        if (cleanupError.code !== "ENOENT") {
          console.error("Temporary file cleanup failed:", cleanupError.message);
        }
      }
    }
  }
};

module.exports = {
  uploadFile,
};
