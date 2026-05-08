const assert = require("node:assert/strict");

const request = require("supertest");

const app = require("../src/app");

async function run() {
  const response = await request(app).get("/health");

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.status, "ok");
  assert.ok(response.body.timestamp);

  console.log("health.test.js: passed");
}

run().catch((error) => {
  console.error("health.test.js: failed");
  console.error(error);
  process.exit(1);
});
