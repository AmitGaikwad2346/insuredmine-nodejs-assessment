require("dotenv").config();

const assert = require("assert");
const mongoose = require("mongoose");

const User = require("../models/user.model");
const { resolveUsers } = require("../services/entityResolution.service");

const accountA = new mongoose.Types.ObjectId();
const accountB = new mongoose.Types.ObjectId();

const userAccountMap = new Map([
  ["Account A", accountA],
  ["Account B", accountB],
]);

const createRow = (overrides = {}) => ({
  email: "test@example.com",
  firstname: "Taylor",
  dob: new Date("1990-01-01T00:00:00.000Z"),
  address: "Test Address",
  phone: "9876543210",
  state: "Maharashtra",
  zip: "400001",
  gender: "Male",
  userType: "Customer",
  account_name: "Account A",
  ...overrides,
});

const createItem = (rowNumber, data) => ({
  rowNumber,
  data,
});

const runTests = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "insuredmine_entity_resolution_test",
    });

    console.log("Connected to isolated test database.");

    // Test 1: Repeated rows for the same user and account.
    await User.deleteMany({});

    let result = await resolveUsers(
      [createItem(2, createRow()), createItem(3, createRow())],
      userAccountMap,
    );

    assert.strictEqual(result.userMap.size, 1);
    assert.strictEqual(result.resolvedRows.length, 2);
    assert.strictEqual(result.invalidRows.length, 0);
    assert.strictEqual(await User.countDocuments(), 1);

    console.log("Test 1 passed: Same user and account.");

    // Test 2: Different identities can share the same email.
    await User.deleteMany({});

    result = await resolveUsers(
      [
        createItem(2, createRow()),
        createItem(
          3,
          createRow({
            firstname: "Jordan",
            dob: new Date("1992-05-10T00:00:00.000Z"),
          }),
        ),
      ],
      userAccountMap,
    );

    assert.strictEqual(result.userMap.size, 2);
    assert.strictEqual(result.resolvedRows.length, 2);
    assert.strictEqual(result.invalidRows.length, 0);
    assert.strictEqual(await User.countDocuments(), 2);

    console.log("Test 2 passed: Different identities sharing an email.");

    // Test 3: Same identity assigned to different accounts.
    await User.deleteMany({});

    result = await resolveUsers(
      [
        createItem(2, createRow()),
        createItem(3, createRow({ account_name: "Account B" })),
      ],
      userAccountMap,
    );

    assert.strictEqual(result.userMap.size, 0);
    assert.strictEqual(result.resolvedRows.length, 0);
    assert.strictEqual(result.invalidRows.length, 2);
    assert.strictEqual(await User.countDocuments(), 0);

    console.log("Test 3 passed: Incoming account conflict detected.");

    // Test 4: Existing user assigned to a different account.
    await User.deleteMany({});

    await User.create({
      ...createRow(),
      userAccountId: accountA,
    });

    result = await resolveUsers(
      [createItem(2, createRow({ account_name: "Account B" }))],
      userAccountMap,
    );

    assert.strictEqual(result.userMap.size, 0);
    assert.strictEqual(result.resolvedRows.length, 0);
    assert.strictEqual(result.invalidRows.length, 1);
    assert.strictEqual(await User.countDocuments(), 1);

    console.log("Test 4 passed: Existing account conflict detected.");

    // Test 5: Duplicate existing documents for the same identity.
    await User.deleteMany({});

    await User.create([
      { ...createRow(), userAccountId: accountA },
      { ...createRow(), userAccountId: accountA },
    ]);

    result = await resolveUsers([createItem(2, createRow())], userAccountMap);

    assert.strictEqual(result.userMap.size, 0);
    assert.strictEqual(result.resolvedRows.length, 0);
    assert.strictEqual(result.invalidRows.length, 1);

    console.log("Test 5 passed: Duplicate existing identity detected.");

    console.log("\nAll 5 entity-resolution tests passed.");
  } catch (error) {
    console.error("\nEntity-resolution test failed:");
    console.error(error);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
      console.log("Temporary test database cleaned up.");
    }
  }
};

runTests();
