import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../support/world";
import { ShoppingCart } from "../pages/shopping-cart";

let shoppingCart: ShoppingCart;

function getShoppingCart(world: CustomWorld): ShoppingCart {
  if (!shoppingCart) {
    shoppingCart = new ShoppingCart(world.page);
  }

  return shoppingCart;
}

Given("I am on the Shopping Cart", async function (this: CustomWorld) {
  await getShoppingCart(this).open();
});

When("I press on checkout button", async function (this: CustomWorld) {
  await getShoppingCart(this).clickCheckout();
});

Then("I will be on the checkout page", async function (this: CustomWorld) {
  await getShoppingCart(this).assertOnCheckoutPage();
});
