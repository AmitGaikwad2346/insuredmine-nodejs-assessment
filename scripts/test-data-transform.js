const { transformRow } = require("../services/dataTransform.service");

const sampleRow = {
  agent: " Alex Morgan ",
  userType: " Active Client ",
  policy_number: "TESTPOLICY001",
  company_name: " Demo Insurance Company ",
  category_name: " Commercial Auto ",
  policy_start_date: "2024-01-01",
  policy_end_date: "2025-01-01",
  account_name: " Taylor Sample ",
  email: " TAYLOR@EXAMPLE.COM ",
  gender: "",
  firstname: " Taylor ",
  phone: "1234567890",
  address: "123 Demo Street",
  state: "CA",
  zip: "90210",
  dob: "1990-05-15",
};

const transformedRow = transformRow(sampleRow);

console.log("Data transformation test");
console.log("Original email:", sampleRow.email);
console.log("Transformed email:", transformedRow.email);
console.log("Phone type:", typeof transformedRow.phone);
console.log("ZIP type:", typeof transformedRow.zip);
console.log("DOB is Date:", transformedRow.dob instanceof Date);
