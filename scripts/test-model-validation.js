const Agent = require("../models/agent.model");
const User = require("../models/user.model");
const Policy = require("../models/policy.model");

const testModelValidation = async () => {
  const testCases = [
    {
      name: "Agent validation",
      document: new Agent({}),
    },
    {
      name: "User validation",
      document: new User({
        email: "invalid-email",
      }),
    },
    {
      name: "Policy validation",
      document: new Policy({}),
    },
  ];

  for (const testCase of testCases) {
    try {
      await testCase.document.validate();
      console.log(`${testCase.name}: Unexpectedly passed`);
    } catch (error) {
      console.log(`${testCase.name}: Correctly rejected invalid data`);
      console.log("Reason:", error.message);
    }
  }
};

testModelValidation().catch((error) => {
  console.error("Model validation test failed:", error.message);
  process.exitCode = 1;
});
