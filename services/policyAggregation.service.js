const Policy = require("../models/policy.model");

const getPoliciesGroupedByUser = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const pipeline = [
    // Join User collection
    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },

    // Join Agent collection
    {
      $lookup: {
        from: "agents",
        localField: "agentId",
        foreignField: "_id",
        as: "agent",
      },
    },
    { $unwind: "$agent" },

    // Join Carrier collection
    {
      $lookup: {
        from: "carriers",
        localField: "companyId",
        foreignField: "_id",
        as: "carrier",
      },
    },
    { $unwind: "$carrier" },

    // Join LOB collection
    {
      $lookup: {
        from: "lobs",
        localField: "categoryId",
        foreignField: "_id",
        as: "lob",
      },
    },
    { $unwind: "$lob" },

    // Join UserAccount collection
    {
      $lookup: {
        from: "useraccounts",
        localField: "userAccountId",
        foreignField: "_id",
        as: "userAccount",
      },
    },
    { $unwind: "$userAccount" },

    // Group policies by user
    {
      $group: {
        _id: "$userId",

        user: { $first: "$user" },

        policyCount: { $sum: 1 },

        policies: {
          $push: {
            policy_number: "$policy_number",
            policy_start_date: "$policy_start_date",
            policy_end_date: "$policy_end_date",

            agent: "$agent",
            carrier: "$carrier",
            category: "$lob",
            userAccount: "$userAccount",
          },
        },
      },
    },

    // Sort users alphabetically
    {
      $sort: {
        "user.firstname": 1,
      },
    },

    // Pagination and total user count
    {
      $facet: {
        metadata: [{ $count: "totalUsers" }],

        data: [{ $skip: skip }, { $limit: limit }],
      },
    },
  ];

  const result = await Policy.aggregate(pipeline);

  const response = result[0] || {
    metadata: [],
    data: [],
  };

  return {
    totalUsers: response.metadata[0]?.totalUsers || 0,
    page,
    limit,
    totalPages: Math.ceil((response.metadata[0]?.totalUsers || 0) / limit),
    users: response.data,
  };
};

module.exports = {
  getPoliciesGroupedByUser,
};
