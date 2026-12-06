const User = require("../models/user.model");
const Policy = require("../models/policy.model");

const searchPoliciesByUsername = async (username) => {
  // Normalize the search input
  const email = username.trim().toLowerCase();

  // Find all users matching the email
  const users = await User.find({ email });

  if (users.length === 0) {
    return {
      users: [],
      policies: [],
      totalPolicies: 0,
    };
  }

  // Extract all matching User ObjectIds
  const userIds = users.map((user) => user._id);

  // Find policies belonging to these users
  const policies = await Policy.find({
    userId: { $in: userIds },
  })
    .populate("userId")
    .populate("agentId")
    .populate("companyId")
    .populate("categoryId")
    .populate("userAccountId")
    .sort({ createdAt: -1 });

  return {
    users,
    policies,
    totalPolicies: policies.length,
  };
};

module.exports = {
  searchPoliciesByUsername,
};
