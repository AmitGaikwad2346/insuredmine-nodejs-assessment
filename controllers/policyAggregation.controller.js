const {
  getPoliciesGroupedByUser,
} = require("../services/policyAggregation.service");

const getAggregatedPolicies = async (req, res, next) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1;
    const limit = Number.parseInt(req.query.limit, 10) || 10;

    if (page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        message: "Page must be at least 1 and limit must be between 1 and 100",
      });
    }

    const result = await getPoliciesGroupedByUser(page, limit);

    return res.status(200).json({
      success: true,
      message: "Policies aggregated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAggregatedPolicies,
};
