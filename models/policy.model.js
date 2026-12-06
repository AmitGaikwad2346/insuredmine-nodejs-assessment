const mongoose = require("mongoose");

const policySchema = new mongoose.Schema(
  {
    policy_number: {
      type: String,
      required: [true, "Policy number is required"],
      trim: true,
      // unique: true,
    },

    policy_start_date: {
      type: Date,
      required: [true, "Policy start date is required"],
    },

    policy_end_date: {
      type: Date,
      required: [true, "Policy end date is required"],
      validate: {
        validator: function (value) {
          return value > this.policy_start_date;
        },
        message: "Policy end date must be after start date",
      },
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LOB",
      required: [true, "LOB reference is required"],
    },

    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Carrier",
      required: [true, "Carrier reference is required"],
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },

    agentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agent",
      required: [true, "Agent reference is required"],
    },

    userAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserAccount",
      required: [true, "User account reference is required"],
    },
  },
  {
    timestamps: true,
  },
);

// Policy number lookup
policySchema.index({ policy_number: 1 }, { unique: true });

// Aggregation and customer lookup
policySchema.index({ userId: 1 });

// Carrier-based filtering
policySchema.index({ companyId: 1 });

// Category-based filtering
policySchema.index({ categoryId: 1 });

// Agent-based filtering
policySchema.index({ agentId: 1 });

// Account-based filtering
policySchema.index({ userAccountId: 1 });

// Date-based filtering
policySchema.index({
  policy_start_date: 1,
  policy_end_date: 1,
});

const Policy = mongoose.model("Policy", policySchema);

module.exports = Policy;
