const express = require("express");
const router = express.Router();

const {
  scheduleMessage,
} = require("../controllers/scheduledMessage.controller");

router.post("/schedule", scheduleMessage);

module.exports = router;
