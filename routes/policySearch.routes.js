const express = require("express");

const { searchPolicies } = require("../controllers/policySearch.controller");

const {
  getAggregatedPolicies,
} = require("../controllers/policyAggregation.controller");

const router = express.Router();

router.get("/search", searchPolicies);
router.get("/aggregate", getAggregatedPolicies);

module.exports = router;
