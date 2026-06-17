@db
Feature: Registration database validation

  Scenario: Newly registered user is persisted in database
    Given database testing is enabled
    And I am on the register page
    When I register a new random user
    Then I should be on the login page
    When I query the database for the created username
    Then the created user should exist in database
    And the created user should have expected profile in database
    And there should be exactly one record for created username
    When I delete the created user from database
