import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { ApiClient } from "../support/api-client";
import {
  getApiClient,
  getApiResponse,
  logApiResponse,
  setApiClient,
  setApiResponse,
} from "../support/api-test-context";

Given("API base URL is configured", function () {
  const apiBaseUrl = process.env.API_BASE_URL ?? process.env.BASE_URL;
  if (!apiBaseUrl) {
    throw new Error(
      "Set API_BASE_URL or BASE_URL in .env before running API tests.",
    );
  }

  setApiClient(new ApiClient(apiBaseUrl));
});

When("I send a GET request to {string}", async function (path: string) {
  const response = await getApiClient().get(path);
  setApiResponse(response);
  logApiResponse("GET", path, response);
});

When(
  "I send a POST request to {string} with JSON:",
  async function (path: string, docString: string) {
    const payload = JSON.parse(docString);
    const response = await getApiClient().post(path, payload);
    setApiResponse(response);
    logApiResponse("POST", path, response);
  },
);

Then("the API response status should be {int}", function (statusCode: number) {
  expect(getApiResponse().status).toBe(statusCode);
});

Then("the API response should be a JSON array", function () {
  expect(Array.isArray(getApiResponse().jsonBody)).toBeTruthy();
});

Then("the API response should be boolean", function () {
  expect(typeof getApiResponse().jsonBody).toBe("boolean");
});

Then("the API response body should be empty", function () {
  expect(getApiResponse().rawBody.trim()).toBe("");
});

Then(
  "the API response should include header containing {string}",
  function (headerValue: string) {
    const contentType = getApiResponse().headers.get("content-type") ?? "";
    expect(contentType.toLowerCase()).toContain(headerValue.toLowerCase());
  },
);
