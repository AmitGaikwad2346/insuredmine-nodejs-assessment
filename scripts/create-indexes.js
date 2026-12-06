require("dotenv").config();

const mongoose = require("mongoose");

const Agent = require("../models/agent.model");
const User = require("../models/user.model");
const UserAccount = require("../models/userAccount.model");
const LOB = require("../models/lob.model");
const Carrier = require("../models/carrier.model");
const Policy = require("../models/policy.model");

const models = [Agent, User, UserAccount, LOB, Carrier, Policy];

const createIndexes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const model of models) {
      await model.createIndexes();

      console.log(`Indexes created for ${model.collection.name}`);
    }

    console.log("All indexes created successfully");
  } catch (error) {
    console.error("Index creation failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createIndexes();
