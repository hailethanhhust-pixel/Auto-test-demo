@cart
Feature: Cart flow validation

  Scenario: Register, login, add a book to cart, and reach checkout
    Given database testing is enabled
    And I have a newly registered user for purchase flow
    When I login with the created user
    And I add the first available book to the cart
    And I open the shopping cart
    And I proceed to checkout from shopping cart
    When I clean up purchase test data from database
