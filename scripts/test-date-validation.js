const { normalizeDate } = require("../services/dataTransform.service");

const testDates = [
  "2018-11-02",
  "2020-02-29",
  "2019-02-30",
  "2023-13-01",
  "invalid-date",
  "",
];

testDates.forEach((value) => {
  try {
    const result = normalizeDate(value);

    console.log(value || "(empty)", "=>", result);
  } catch (error) {
    console.log(value, "=> REJECTED:", error.message);
  }
});
