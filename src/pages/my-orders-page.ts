import { expect, Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class MyOrdersPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    const baseUrl = process.env.BASE_URL ?? "http://localhost:53424";
    await this.navigate(`${baseUrl}/myorders`);
    await expect(this.page).toHaveURL(/\/myorders$/, { timeout: 20_000 });
  }

  async assertVisible(): Promise<void> {
    await expect(
      this.page.getByText("My Orders", { exact: false }),
    ).toBeVisible({
      timeout: 20_000,
    });
  }

  async assertOrderVisible(orderId: string): Promise<void> {
    const orderIdCell = this.page.getByRole("cell", { name: orderId });
    await expect(orderIdCell).toBeVisible({ timeout: 20_000 });
  }
}
