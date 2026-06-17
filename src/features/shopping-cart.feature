@shopping-cart
Feature: Shopping Cart

  Scenario: check the navigation
    Given database testing is enabled
    And I have a newly registered user for purchase flow
    When I login with the created user
    And I add the first available book to the cart
    And I open the shopping cart
    And I press on checkout button
    Then I will be on the checkout page
    When I clean up purchase test data from database
