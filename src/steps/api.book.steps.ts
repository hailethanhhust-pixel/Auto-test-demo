import { When } from "@cucumber/cucumber";
import {
  getApiClient,
  logApiResponse,
  setApiResponse,
} from "../support/api-test-context";

When("I request book categories via API", async function () {
  const path = "/api/Book/GetCategoriesList";
  const response = await getApiClient().get(path);
  setApiResponse(response);
  logApiResponse("GET", path, response);
});
