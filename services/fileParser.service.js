const fs = require("fs");
const csv = require("csv-parser");
const XLSX = require("xlsx");
const path = require("path");

// Parse CSV files and handle both file-stream and parser errors.
const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];

    const fileStream = fs.createReadStream(filePath);
    const csvParser = csv();

    fileStream.on("error", reject);
    csvParser.on("error", reject);

    csvParser.on("data", (row) => {
      results.push(row);
    });

    csvParser.on("end", () => {
      resolve(results);
    });

    fileStream.pipe(csvParser);
  });
};

// Parse XLSX files.
const parseXLSX = (filePath) => {
  const workbook = XLSX.readFile(filePath);

  const sheetName = workbook.SheetNames[0];

  if (!sheetName) {
    throw new Error("Excel file does not contain any worksheets");
  }

  const worksheet = workbook.Sheets[sheetName];

  return XLSX.utils.sheet_to_json(worksheet, {
    defval: "",
  });
};

// Detect file format using the original filename.
const parseFile = async (filePath, originalFileName) => {
  if (!filePath) {
    throw new Error("File path is required");
  }

  if (!originalFileName) {
    throw new Error("Original file name is required");
  }

  const extension = path.extname(originalFileName).toLowerCase();

  switch (extension) {
    case ".csv":
      return parseCSV(filePath);

    case ".xlsx":
      return parseXLSX(filePath);

    default:
      throw new Error("Unsupported file format. Only CSV and XLSX are allowed");
  }
};

module.exports = {
  parseCSV,
  parseXLSX,
  parseFile,
};
