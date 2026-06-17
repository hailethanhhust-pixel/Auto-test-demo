@db
Feature: Database validation

  Scenario: Validate users table has data
    Given database testing is enabled
    When I run database query "SELECT TOP 1 * FROM UserMaster"
    Then the query should return at least 1 rows
