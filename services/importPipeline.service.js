const path = require("path");

const { parseFile } = require("./fileParser.service");
const { transformRow } = require("./dataTransform.service");
const { validateImportRow } = require("../validators/import.validator");

const processImportFile = async (filePath, originalFileName) => {
  const rows = await parseFile(filePath, originalFileName);

  const validRows = [];
  const invalidRows = [];

  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];

    // Row 1 contains the column headers.
    const rowNumber = index + 2;

    try {
      const transformedRow = transformRow(row);

      const validation = validateImportRow(transformedRow);

      if (!validation.isValid) {
        invalidRows.push({
          rowNumber,
          errors: validation.errors,
        });

        continue;
      }

      validRows.push({
        rowNumber,
        data: transformedRow,
      });
    } catch (error) {
      // Transformation errors are reported against this row.
      invalidRows.push({
        rowNumber,
        errors: [error.message],
      });
    }
  }

  return {
    fileName: path.basename(originalFileName),
    summary: {
      totalRows: rows.length,
      validRows: validRows.length,
      invalidRows: invalidRows.length,
    },
    validRows,
    invalidRows,
  };
};

module.exports = {
  processImportFile,
};
