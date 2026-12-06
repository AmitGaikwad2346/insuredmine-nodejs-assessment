const normalizeString = (value) => {
  if (value === undefined || value === null) {
    return null;
  }

  const normalizedValue = String(value).trim();

  return normalizedValue === "" ? null : normalizedValue;
};

const normalizeEmail = (value) => {
  const email = normalizeString(value);

  return email ? email.toLowerCase() : null;
};

const normalizePhone = (value) => {
  const phone = normalizeString(value);

  return phone;
};

const normalizeDate = (value) => {
  const dateValue = normalizeString(value);

  // Missing dates will be handled by row validation.
  if (!dateValue) {
    return null;
  }

  // Expected source format: YYYY-MM-DD
  const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/;
  const match = dateValue.match(datePattern);

  if (!match) {
    throw new Error(`Invalid date format: ${dateValue}`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(Date.UTC(year, month - 1, day));

  // Prevent JavaScript from silently normalizing invalid dates.
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error(`Invalid calendar date: ${dateValue}`);
  }

  return date;
};

const transformRow = (row) => {
  return {
    agent: normalizeString(row.agent),
    userType: normalizeString(row.userType),

    policy_number: normalizeString(row.policy_number),

    company_name: normalizeString(row.company_name),
    category_name: normalizeString(row.category_name),

    policy_start_date: normalizeDate(row.policy_start_date),
    policy_end_date: normalizeDate(row.policy_end_date),

    account_name: normalizeString(row.account_name),

    email: normalizeEmail(row.email),
    gender: normalizeString(row.gender),

    firstname: normalizeString(row.firstname),
    phone: normalizePhone(row.phone),

    address: normalizeString(row.address),
    state: normalizeString(row.state),
    zip: normalizeString(row.zip),

    dob: normalizeDate(row.dob),
  };
};

module.exports = {
  normalizeString,
  normalizeEmail,
  normalizePhone,
  normalizeDate,
  transformRow,
};
