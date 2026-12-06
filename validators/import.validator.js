const validateImportRow = (row) => {
  const errors = [];

  const requiredFields = [
    "agent",
    "policy_number",
    "company_name",
    "category_name",
    "policy_start_date",
    "policy_end_date",
    "account_name",
    "email",
    "firstname",
    "dob",
    "userType",
  ];

  // Check mandatory fields.
  requiredFields.forEach((field) => {
    if (row[field] === null || row[field] === undefined || row[field] === "") {
      errors.push(`${field} is required`);
    }
  });

  // Validate email format.
  if (row.email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(row.email)) {
      errors.push("Invalid email format");
    }
  }

  // Validate date objects.
  const dateFields = ["policy_start_date", "policy_end_date", "dob"];

  dateFields.forEach((field) => {
    if (
      row[field] !== null &&
      !(row[field] instanceof Date && !Number.isNaN(row[field].getTime()))
    ) {
      errors.push(`${field} must be a valid date`);
    }
  });

  // Policy end date must be after start date.
  if (
    row.policy_start_date instanceof Date &&
    row.policy_end_date instanceof Date &&
    row.policy_end_date <= row.policy_start_date
  ) {
    errors.push("policy_end_date must be after policy_start_date");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

module.exports = {
  validateImportRow,
};
