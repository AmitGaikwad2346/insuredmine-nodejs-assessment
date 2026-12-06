const mongoose = require("mongoose");

const userAccountSchema = new mongoose.Schema(
  {
    account_name: {
      type: String,
      required: [true, "Account name is required"],
      trim: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

// userAccountSchema.index({ account_name: 1 });

const UserAccount = mongoose.model("UserAccount", userAccountSchema);

module.exports = UserAccount;
