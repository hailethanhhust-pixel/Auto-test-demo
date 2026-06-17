@db @add-book
Feature: Add book to category

  Scenario: Add a new book and verify it is saved in the correct category
    Given database testing is enabled
    When I add a book "TypeScript Testing Guide" by "John Tester" to the "Fiction" category with price 350
    Then the book should exist in the database with the correct category
    When I delete the added book from database

  Scenario: Add a book to Fantasy category
    Given database testing is enabled
    When I add a book "Dragons of Code" by "Jane Dev" to the "Fantasy" category with price 250
    Then the book should exist in the database with the correct category
    When I delete the added book from database
