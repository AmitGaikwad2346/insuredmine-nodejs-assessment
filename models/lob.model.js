const mongoose = require("mongoose");

const lobSchema = new mongoose.Schema(
  {
    category_name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

// lobSchema.index({ category_name: 1 });

const LOB = mongoose.model("LOB", lobSchema);

module.exports = LOB;
