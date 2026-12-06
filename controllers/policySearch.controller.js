const {
  searchPoliciesByUsername,
} = require("../services/policySearch.service");

const searchPolicies = async (req, res, next) => {
  try {
    const { username } = req.query;

    if (!username || !username.trim()) {
      return res.status(400).json({
        success: false,
        message: "Username (email) is required",
      });
    }

    const result = await searchPoliciesByUsername(username);

    if (result.users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Policy information retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  searchPolicies,
};
