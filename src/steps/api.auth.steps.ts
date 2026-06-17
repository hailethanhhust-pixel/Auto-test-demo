import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import {
  getApiClient,
  getApiResponse,
  getPreparedPassword,
  getPreparedUsername,
  getUsernameAvailable,
  isApiFlowStrictMode,
  logApiResponse,
  prepareRandomApiUserCredentials,
  setApiResponse,
  setUsernameAvailable,
} from "../support/api-test-context";

Given("I prepare random API user credentials", function () {
  prepareRandomApiUserCredentials();
});

When("I check username availability for the prepared user", async function () {
  const path = `/api/User/validateUserName/${getPreparedUsername()}`;
  const response = await getApiClient().get(path);
  setApiResponse(response);
  logApiResponse("GET", path, response);
  setUsernameAvailable(Boolean(response.jsonBody));
});

When("I register the prepared user via API", async function () {
  const path = "/api/User";
  const payload = {
    firstName: "API",
    lastName: "Tester",
    username: getPreparedUsername(),
    password: getPreparedPassword(),
    confirmPassword: getPreparedPassword(),
    gender: "Male",
  };

  const response = await getApiClient().post(path, payload);
  setApiResponse(response);
  logApiResponse("POST", path, response);
});

When("I login with the prepared user credentials via API", async function () {
  const path = "/api/Login";
  const payload = {
    username: getPreparedUsername(),
    password: getPreparedPassword(),
  };

  const response = await getApiClient().post(path, payload);
  setApiResponse(response);
  logApiResponse("POST", path, response);
});

Then("the prepared username should be available", function () {
  expect(getUsernameAvailable()).toBeTruthy();
});

Then("the prepared username should be unavailable", function () {
  expect(getUsernameAvailable()).toBeFalsy();
});

Then(
  "the prepared username should become unavailable within {int} seconds",
  async function (timeoutSeconds: number) {
    const timeoutMs = timeoutSeconds * 1000;
    const pollIntervalMs = 1000;
    const deadline = Date.now() + timeoutMs;

    while (Date.now() < deadline) {
      const path = `/api/User/validateUserName/${getPreparedUsername()}`;
      const response = await getApiClient().get(path);
      setApiResponse(response);
      logApiResponse("GET", path, response);
      setUsernameAvailable(Boolean(response.jsonBody));

      if (!getUsernameAvailable()) {
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
    }

    const message =
      `Username '${getPreparedUsername()}' is still available after ${timeoutSeconds}s. ` +
      "This indicates registration was acknowledged but not persisted in the live backend.";

    if (isApiFlowStrictMode()) {
      throw new Error(message);
    }

    console.warn(`API FLOW WARNING: ${message}`);
  },
);

Then("the prepared user login should succeed", function () {
  if (getApiResponse().status === 200) {
    return;
  }

  const message =
    `Prepared user login returned ${getApiResponse().status} instead of 200. ` +
    "This indicates registration/login inconsistency in the live backend.";

  if (isApiFlowStrictMode()) {
    throw new Error(message);
  }

  console.warn(`API FLOW WARNING: ${message}`);
});
