@e2e-purchase
Feature: End-to-end purchase flow

  Scenario: Register, place an order, and validate it in UI API and database
    Given database testing is enabled
    And I have a newly registered user for purchase flow
    When I login with the created user
    And I place an order for the first available book via API
    And I open My Orders page
    Then I should see the newly placed order in My Orders
    When I fetch created user orders via API
    Then the orders API should return the latest created order
    When I query the database for the created user's latest order
    Then the latest order should exist in database
    And the latest order should include at least 1 order detail rows
    And the latest order ID should match the one shown in UI
    When I clean up purchase test data from database
