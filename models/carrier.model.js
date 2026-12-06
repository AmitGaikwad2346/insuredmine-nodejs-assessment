const mongoose = require("mongoose");

const carrierSchema = new mongoose.Schema(
  {
    company_name: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

// carrierSchema.index({ company_name: 1 });

const Carrier = mongoose.model("Carrier", carrierSchema);

module.exports = Carrier;
