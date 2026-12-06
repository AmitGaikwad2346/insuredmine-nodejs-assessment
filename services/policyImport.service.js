const Policy = require("../models/policy.model");
const { getUserIdentityKey } = require("./entityResolution.service");

const insertPolicies = async ({
  resolvedRows,
  agentMap,
  carrierMap,
  lobMap,
  userAccountMap,
  userMap,
}) => {
  const operations = [];
  const invalidRows = [];

  for (const item of resolvedRows) {
    const row = item.data || item;
    const rowNumber = item.rowNumber || null;

    // Resolve all required MongoDB references
    const agentId = agentMap.get(row.agent);
    const companyId = carrierMap.get(row.company_name);
    const categoryId = lobMap.get(row.category_name);
    const userAccountId = userAccountMap.get(row.account_name);

    const userId = userMap.get(getUserIdentityKey(row));

    // Do not insert a policy with missing references
    const missingReferences = [];

    if (!agentId) missingReferences.push("Agent");
    if (!companyId) missingReferences.push("Carrier");
    if (!categoryId) missingReferences.push("LOB");
    if (!userAccountId) missingReferences.push("User Account");
    if (!userId) missingReferences.push("User");

    if (missingReferences.length > 0) {
      invalidRows.push({
        rowNumber,
        policy_number: row.policy_number,
        errors: [`Unable to resolve: ${missingReferences.join(", ")}`],
      });

      continue;
    }

    // Prepare an idempotent policy insertion
    operations.push({
      updateOne: {
        filter: {
          policy_number: row.policy_number,
        },
        update: {
          $setOnInsert: {
            policy_number: row.policy_number,
            policy_start_date: row.policy_start_date,
            policy_end_date: row.policy_end_date,
            agentId,
            companyId,
            categoryId,
            userId,
            userAccountId,
          },
        },
        upsert: true,
      },
    });
  }

  if (operations.length === 0) {
    return {
      totalResolvedRows: resolvedRows.length,
      attemptedPolicies: 0,
      insertedPolicies: 0,
      existingPolicies: 0,
      invalidRows,
    };
  }

  // Insert multiple policies in one bulk operation
  const result = await Policy.bulkWrite(operations, { ordered: false });

  return {
    totalResolvedRows: resolvedRows.length,
    attemptedPolicies: operations.length,
    insertedPolicies: result.upsertedCount,
    existingPolicies: result.matchedCount,
    invalidRows,
  };
};

module.exports = {
  insertPolicies,
};
