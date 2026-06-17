@api
Feature: API validation

  @search-api
  Scenario: Get categories returns JSON array
    Given API base URL is configured
    When I request book categories via API
    Then the API response status should be 200
    And the API response should include header containing "application/json"
    And the API response should be a JSON array

  Scenario: Validate username API returns boolean
    Given API base URL is configured
    When I send a GET request to "/api/User/validateUserName/copilot_new_user_123"
    Then the API response status should be 200
    And the API response should be boolean

  Scenario: Login API rejects invalid credentials
    Given API base URL is configured
    When I send a POST request to "/api/Login" with JSON:
      """
      {
        "username": "invalid_user_123",
        "password": "invalid_pass_123"
      }
      """
    Then the API response status should be 401
    And the API response body should be empty

  @api-flow
  Scenario: Register then validate username then login
    Given API base URL is configured
    And I prepare random API user credentials
    When I check username availability for the prepared user
    Then the prepared username should be available
    When I register the prepared user via API
    Then the API response status should be 200
    When I check username availability for the prepared user
    Then the prepared username should become unavailable within 10 seconds
    When I login with the prepared user credentials via API
    Then the prepared user login should succeed
