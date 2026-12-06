const Agent = require("../models/agent.model");
const Carrier = require("../models/carrier.model");
const LOB = require("../models/lob.model");
const UserAccount = require("../models/userAccount.model");
const User = require("../models/user.model");

// Create or reuse named entities in batches.
const resolveNamedEntities = async (Model, fieldName, values) => {
  const uniqueValues = [
    ...new Set(
      values
        .filter((value) => typeof value === "string" && value.trim())
        .map((value) => value.trim()),
    ),
  ];

  if (uniqueValues.length === 0) {
    return new Map();
  }

  const operations = uniqueValues.map((value) => ({
    updateOne: {
      filter: { [fieldName]: value },
      update: {
        $setOnInsert: { [fieldName]: value },
      },
      upsert: true,
    },
  }));

  await Model.bulkWrite(operations, { ordered: false });

  const documents = await Model.find({
    [fieldName]: { $in: uniqueValues },
  })
    .select(`_id ${fieldName}`)
    .lean();

  return new Map(
    documents.map((document) => [document[fieldName], document._id]),
  );
};

// Generate a consistent identity key using email + firstname + DOB.
const getUserIdentityKey = (user) => {
  const email = user.email.trim().toLowerCase();
  const firstname = user.firstname.trim().toLowerCase();
  const dob = new Date(user.dob).getTime();

  return JSON.stringify([email, firstname, dob]);
};

// Resolve users using email + firstname + DOB.
// Different identities may share an email, but one identity must map to one account.
const resolveUsers = async (validRows, userAccountMap) => {
  const invalidRows = [];
  const userMap = new Map();

  const identityAccountIds = new Map();
  const uniqueUsers = new Map();
  const conflictingIdentityKeys = new Set();

  // First identify all account assignments for each incoming user identity.
  for (const item of validRows) {
    const row = item.data;
    const identityKey = getUserIdentityKey(row);
    const userAccountId = userAccountMap.get(row.account_name);

    if (!userAccountId) {
      invalidRows.push({
        rowNumber: item.rowNumber,
        errors: [`User Account not found: ${row.account_name}`],
      });
      continue;
    }

    if (!identityAccountIds.has(identityKey)) {
      identityAccountIds.set(identityKey, new Set());
    }

    identityAccountIds.get(identityKey).add(userAccountId.toString());

    // Keep the first occurrence as the candidate user.
    // Conflicting account assignments are detected after all rows are examined.
    if (!uniqueUsers.has(identityKey)) {
      uniqueUsers.set(identityKey, {
        identityKey,
        email: row.email.trim().toLowerCase(),
        firstname: row.firstname.trim(),
        dob: row.dob,
        address: row.address,
        phone: row.phone,
        state: row.state,
        zip: row.zip,
        gender: row.gender,
        userType: row.userType,
        userAccountId,
      });
    }
  }

  // A single identity must not be associated with multiple accounts in the same file.
  for (const [identityKey, accountIds] of identityAccountIds) {
    if (accountIds.size > 1) {
      conflictingIdentityKeys.add(identityKey);
    }
  }

  const users = [...uniqueUsers.values()].filter(
    (user) => !conflictingIdentityKeys.has(user.identityKey),
  );

  // Report every incoming row that belongs to an identity with conflicting accounts.
  for (const item of validRows) {
    const identityKey = getUserIdentityKey(item.data);

    if (conflictingIdentityKeys.has(identityKey)) {
      invalidRows.push({
        rowNumber: item.rowNumber,
        errors: [
          `User is associated with multiple accounts: ${item.data.email}`,
        ],
      });
    }
  }

  if (users.length === 0) {
    return {
      userMap,
      invalidRows,
      resolvedRows: [],
    };
  }

  const emails = [...new Set(users.map((user) => user.email))];

  // Fetch existing users in one query.
  // Email is intentionally non-unique; identity is determined by email + firstname + DOB.
  const existingUsers = await User.find({
    email: { $in: emails },
  }).lean();

  const existingUserMap = new Map();

  // Detect duplicate database documents for the same composite identity.
  for (const existingUser of existingUsers) {
    const identityKey = getUserIdentityKey(existingUser);

    if (existingUserMap.has(identityKey)) {
      conflictingIdentityKeys.add(identityKey);
      continue;
    }

    existingUserMap.set(identityKey, existingUser);
  }

  // Check whether an existing identity is already associated with a different account.
  for (const user of users) {
    const existingUser = existingUserMap.get(user.identityKey);

    if (
      existingUser &&
      existingUser.userAccountId?.toString() !== user.userAccountId.toString()
    ) {
      conflictingIdentityKeys.add(user.identityKey);
    }
  }

  // Exclude all identities that conflict with existing database relationships.
  const safeUsers = users.filter(
    (user) => !conflictingIdentityKeys.has(user.identityKey),
  );

  // Report existing identity/account conflicts against every affected input row.
  for (const item of validRows) {
    const identityKey = getUserIdentityKey(item.data);

    if (
      conflictingIdentityKeys.has(identityKey) &&
      !invalidRows.some((invalidRow) => invalidRow.rowNumber === item.rowNumber)
    ) {
      invalidRows.push({
        rowNumber: item.rowNumber,
        errors: [
          `Existing user identity or account conflict: ${item.data.email}`,
        ],
      });
    }
  }

  // Create only users that do not already exist.
  const operations = safeUsers
    .filter((user) => !existingUserMap.has(user.identityKey))
    .map((user) => ({
      updateOne: {
        filter: {
          email: user.email,
          firstname: user.firstname,
          dob: user.dob,
        },
        update: {
          $setOnInsert: {
            firstname: user.firstname,
            dob: user.dob,
            email: user.email,
            address: user.address,
            phone: user.phone,
            state: user.state,
            zip: user.zip,
            gender: user.gender,
            userType: user.userType,
            userAccountId: user.userAccountId,
          },
        },
        upsert: true,
      },
    }));

  if (operations.length > 0) {
    await User.bulkWrite(operations, { ordered: false });
  }

  // Fetch resolved users and build the final identity-to-ID lookup map.
  if (safeUsers.length > 0) {
    const safeEmails = [...new Set(safeUsers.map((user) => user.email))];

    const resolvedUsers = await User.find({
      email: { $in: safeEmails },
    }).lean();

    const resolvedUserMap = new Map(
      resolvedUsers.map((document) => [getUserIdentityKey(document), document]),
    );

    for (const user of safeUsers) {
      const matchingUser = resolvedUserMap.get(user.identityKey);

      if (matchingUser) {
        userMap.set(user.identityKey, matchingUser._id);
      }
    }
  }

  // Return only rows whose users were successfully resolved.
  const resolvedRows = validRows.filter((item) => {
    const identityKey = getUserIdentityKey(item.data);
    return userMap.has(identityKey);
  });

  return {
    userMap,
    invalidRows,
    resolvedRows,
  };
};

// Resolve all supporting entities.
const resolveSupportingEntities = async (validRows) => {
  const rows = validRows.map((item) => item.data);

  const [agentMap, carrierMap, lobMap, userAccountMap] = await Promise.all([
    resolveNamedEntities(
      Agent,
      "agent_name",
      rows.map((row) => row.agent),
    ),
    resolveNamedEntities(
      Carrier,
      "company_name",
      rows.map((row) => row.company_name),
    ),
    resolveNamedEntities(
      LOB,
      "category_name",
      rows.map((row) => row.category_name),
    ),
    resolveNamedEntities(
      UserAccount,
      "account_name",
      rows.map((row) => row.account_name),
    ),
  ]);

  // Resolve users after user accounts are available.
  const userResult = await resolveUsers(validRows, userAccountMap);

  return {
    agentMap,
    carrierMap,
    lobMap,
    userAccountMap,
    userMap: userResult.userMap,
    invalidRows: userResult.invalidRows,
    resolvedRows: userResult.resolvedRows,
  };
};

module.exports = {
  resolveNamedEntities,
  resolveUsers,
  resolveSupportingEntities,
  getUserIdentityKey,
};
