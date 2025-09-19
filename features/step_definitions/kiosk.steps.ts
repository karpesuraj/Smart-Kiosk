import { Given, When, Then } from "@cucumber/cucumber";
import assert from "assert";
import fetch from "node-fetch";

let response: any;

Given("the kiosk is running", async function () {
  // Optionally you can ping a /health endpoint if implemented
  // For now, just a placeholder
  return true;
});

When(
  "I scan a product with id {string} and name {string}",
  async function (id: string, name: string) {
    response = await fetch("http://localhost:3000/kiosk/scan-product", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name }),
    });
  }
);

When("I perform checkout", async function () {
  response = await fetch("http://localhost:3000/kiosk/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
});

When("I request the kiosk status", async function () {
  response = await fetch("http://localhost:3000/kiosk/status", {
    method: "GET",
  });
});

Then("the response should have status {int}", async function (expectedStatus: number) {
  assert.strictEqual(response.status, expectedStatus, 
    `Expected status ${expectedStatus}, but got ${response?.status}`);
});

Then("the response should contain {string}", async function (expectedText: string) {
  const body = await response.text();
  assert.ok(
    body.includes(expectedText),
    `Expected response to contain "${expectedText}", but got "${body}"`
  );
});
