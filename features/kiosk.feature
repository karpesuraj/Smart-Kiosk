Feature: Smart Kiosk API
  As a customer using the kiosk
  I want to scan products and checkout
  So that I can complete my purchase

  Scenario: Scan a product successfully
    Given the kiosk is running
    When I scan a product with id "123" and name "Apple"
    Then the response should have status 200
    And the response should contain "Product scanned successfully"

  Scenario: Scan a product with missing name
    Given the kiosk is running
    When I scan a product with id "124" and name ""
    Then the response should have status 400
    And the response should contain "Invalid product"

  Scenario: Scan a product with missing id
    Given the kiosk is running
    When I scan a product with id "" and name "Banana"
    Then the response should have status 400
    And the response should contain "Invalid product"

  Scenario: Checkout after scanning products
    Given the kiosk is running
    When I scan a product with id "125" and name "Milk"
    And I perform checkout
    Then the response should have status 200
    And the response should contain "Checkout complete"

  Scenario: Checkout without scanning any product
    Given the kiosk is running
    When I perform checkout
    Then the response should have status 400
    And the response should contain "No products scanned"

  Scenario: Multiple products in one session
    Given the kiosk is running
    When I scan a product with id "201" and name "Bread"
    And I scan a product with id "202" and name "Eggs"
    And I scan a product with id "203" and name "Juice"
    And I perform checkout
    Then the response should have status 200
    And the response should contain "Checkout complete"
    And the response should contain "Bread"
    And the response should contain "Eggs"
    And the response should contain "Juice"

  Scenario: Perform double checkout
    Given the kiosk is running
    When I scan a product with id "301" and name "Cheese"
    And I perform checkout
    And I perform checkout
    Then the response should have status 400
    And the response should contain "No products scanned"

  Scenario: Get kiosk status after scanning
    Given the kiosk is running
    When I scan a product with id "401" and name "Chips"
    And I request the kiosk status
    Then the response should have status 200
    And the response should contain "Chips"
