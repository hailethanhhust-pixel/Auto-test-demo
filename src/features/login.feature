@login
Feature: Login

  As a BookCart user
  I want to log in successfully and handle invalid login attempts
  So that authentication is validated end to end

  Scenario: Login fails with invalid credentials
    Given I am on the login page
    When I enter username "invalid_user_123"
    And I enter password "invalid_pass_123"
    And I click the login button
    Then I should see an error message "Invalid login"

  Scenario: Register a new user and reach login page
    Given I am on the register page
    When I register a new random user
    Then I should be on the login page
