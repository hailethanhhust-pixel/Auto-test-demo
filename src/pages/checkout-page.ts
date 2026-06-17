import { expect, Page } from "@playwright/test";
import { BasePage } from "./base-page";

export interface ShippingDetails {
  name: string;
  addressLine1: string;
  addressLine2: string;
  pincode: string;
  state: string;
}

export class CheckoutPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async assertOnCheckoutPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/checkout$/, { timeout: 20_000 });
  }

  async placeOrder(details: ShippingDetails): Promise<void> {
    await this.page.getByLabel("Name").fill(details.name);
    await this.page.getByLabel("Address Line 1").fill(details.addressLine1);
    await this.page.getByLabel("Address Line 2").fill(details.addressLine2);
    await this.page.getByLabel("Pincode").fill(details.pincode);
    await this.page.getByLabel("State").fill(details.state);

    await this.page
      .getByRole("button", { name: "Place Order", exact: true })
      .click();
  }
}
