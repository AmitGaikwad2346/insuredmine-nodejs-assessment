const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstname: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
    },

    dob: {
      type: Date,
      required: [true, "Date of birth is required"],
    },

    address: {
      type: String,
      trim: true,
      default: null,
    },

    phone: {
      type: String,
      trim: true,
      default: null,
    },

    state: {
      type: String,
      trim: true,
      default: null,
    },

    zip: {
      type: String,
      trim: true,
      default: null,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address",
      ],
    },

    gender: {
      type: String,
      trim: true,
      default: null,
    },

    userType: {
      type: String,
      required: [true, "User type is required"],
      trim: true,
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

// Indexes for User lookups
userSchema.index({ email: 1 });
userSchema.index({ userAccountId: 1 });

const User = mongoose.model("User", userSchema);

module.exports = User;
