import { ApiClient, ApiResponse } from "./api-client";

interface ApiTestState {
  apiClient?: ApiClient;
  apiResponse?: ApiResponse;
  preparedUsername: string;
  preparedPassword: string;
  usernameAvailable: boolean;
}

const apiTestState: ApiTestState = {
  preparedUsername: "",
  preparedPassword: "",
  usernameAvailable: false,
};

export function isApiDebugEnabled(): boolean {
  return (process.env.API_DEBUG ?? "false") === "true";
}

export function isApiFlowStrictMode(): boolean {
  return (process.env.API_FLOW_STRICT ?? "true") === "true";
}

export function setApiClient(client: ApiClient): void {
  apiTestState.apiClient = client;
}

export function getApiClient(): ApiClient {
  if (!apiTestState.apiClient) {
    throw new Error(
      "API client is not initialized. Run API base URL setup first.",
    );
  }

  return apiTestState.apiClient;
}

export function setApiResponse(response: ApiResponse): void {
  apiTestState.apiResponse = response;
}

export function getApiResponse(): ApiResponse {
  if (!apiTestState.apiResponse) {
    throw new Error(
      "No API response available. Run an API request step first.",
    );
  }

  return apiTestState.apiResponse;
}

export function prepareRandomApiUserCredentials(): void {
  apiTestState.preparedUsername = `apiuser${Date.now()}`;
  apiTestState.preparedPassword = "QaPass123";
}

export function getPreparedUsername(): string {
  if (!apiTestState.preparedUsername) {
    throw new Error(
      "Prepared API username is missing. Run credential setup first.",
    );
  }

  return apiTestState.preparedUsername;
}

export function getPreparedPassword(): string {
  if (!apiTestState.preparedPassword) {
    throw new Error(
      "Prepared API password is missing. Run credential setup first.",
    );
  }

  return apiTestState.preparedPassword;
}

export function setUsernameAvailable(value: boolean): void {
  apiTestState.usernameAvailable = value;
}

export function getUsernameAvailable(): boolean {
  return apiTestState.usernameAvailable;
}

export function logApiResponse(
  method: string,
  path: string,
  response: ApiResponse,
): void {
  if (!isApiDebugEnabled()) {
    return;
  }

  const headerEntries = Object.fromEntries(response.headers.entries());
  const prettyBody = response.rawBody.trim()
    ? (() => {
        try {
          return JSON.stringify(JSON.parse(response.rawBody), null, 2);
        } catch {
          return response.rawBody;
        }
      })()
    : "<empty body>";

  console.log("\n=== API DEBUG ===");
  console.log(`Request: ${method.toUpperCase()} ${path}`);
  console.log(`Status: ${response.status}`);
  console.log("Headers:", headerEntries);
  console.log("Body:");
  console.log(prettyBody);
  console.log("=== END API DEBUG ===\n");
}
