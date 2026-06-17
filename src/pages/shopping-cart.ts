import { expect, Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class ShoppingCart extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    const baseUrl =
      process.env.BASE_URL ?? "https://bookcart.azurewebsites.net";
    await this.navigate(`${baseUrl}/shopping-cart`);
  }

  async clickCheckout(): Promise<void> {
    await this.page
      .getByRole("button", { name: "CheckOut", exact: true })
      .click();
  }

  async assertOnShoppingCartPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/shopping-cart$/);
    await expect(
      this.page.getByText("Shopping cart", { exact: false }),
    ).toBeVisible();
  }

  async assertOnCheckoutPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/checkout$/, { timeout: 20_000 });
  }
}
