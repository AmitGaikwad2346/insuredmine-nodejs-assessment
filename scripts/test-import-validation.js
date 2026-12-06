const { validateImportRow } = require("../validators/import.validator");

const validRow = {
  agent: "Alex Morgan",
  policy_number: "TESTPOLICY001",
  company_name: "Demo Insurance Company",
  category_name: "Commercial Auto",
  policy_start_date: new Date("2024-01-01"),
  policy_end_date: new Date("2025-01-01"),
  account_name: "Taylor Sample",
  email: "taylor@example.com",
  firstname: "Taylor",
  dob: new Date("1990-05-15"),
  userType: "Active Client",
  gender: null,
  phone: "1234567890",
  address: "123 Demo Street",
  state: "CA",
  zip: "90210",
};

const invalidRow = {
  ...validRow,
  policy_number: "",
  email: "invalid-email",
  policy_end_date: new Date("2023-01-01"),
};

console.log("Valid row result:");
console.log(validateImportRow(validRow));

console.log("\nInvalid row result:");
console.log(validateImportRow(invalidRow));
