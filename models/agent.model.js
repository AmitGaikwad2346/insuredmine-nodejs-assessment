const mongoose = require("mongoose");

const agentSchema = new mongoose.Schema(
  {
    agent_name: {
      type: String,
      required: [true, "Agent name is required"],
      trim: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

// Index for agent lookup
// agentSchema.index({ agent_name: 1 });

const Agent = mongoose.model("Agent", agentSchema);

module.exports = Agent;
