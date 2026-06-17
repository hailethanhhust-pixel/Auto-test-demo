import { expect, Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class HomePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async assertOnHomePage(): Promise<void> {
    const baseUrl = process.env.BASE_URL ?? "http://localhost:53424";
    await expect(this.page).toHaveURL(new RegExp(`${baseUrl}/?$`), {
      timeout: 30_000,
    });
  }

  async addFirstVisibleBookToCart(): Promise<boolean> {
    const addToCartButton = this.page.getByRole("button", {
      name: "Add to Cart",
      exact: true,
    });

    const visibleButtons = await addToCartButton.count();
    if (visibleButtons === 0) {
      return false;
    }

    await expect(addToCartButton.first()).toBeVisible({ timeout: 10_000 });
    await addToCartButton.first().click();
    return true;
  }
}
