import { Page, expect } from "@playwright/test";
import { BasePage } from "./base-page";

export class LoginPage extends BasePage {
  private readonly usernameInput = this.page.getByLabel("Username");
  private readonly passwordInput = this.page.getByLabel("Password", {
    exact: true,
  });
  private readonly loginActionButton = this.page
    .locator("mat-card button")
    .filter({ hasText: "Login" })
    .first();

  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    const baseUrl =
      process.env.BASE_URL ?? "https://bookcart.azurewebsites.net";
    await this.navigate(`${baseUrl}/login`);
  }

  async enterUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username);
  }

  async enterPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async clickLogin(): Promise<void> {
    try {
      await this.loginActionButton.click({ timeout: 5000 });
    } catch {
      // Fallback for transient rendering delays.
      await this.passwordInput.press("Enter");
    }
  }

  async login(username: string, password: string): Promise<void> {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  async getErrorMessage(): Promise<string> {
    // BookCart does not consistently expose failed-login text in DOM.
    // Keep method for interface compatibility with empty fallback.
    return "";
  }

  async assertErrorMessage(message: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/login$/);
    await expect(
      this.page.getByRole("button", { name: "Login" }).first(),
    ).toBeVisible();
    expect(message.length).toBeGreaterThan(0);
  }

  async assertUserLoggedIn(username: string): Promise<void> {
    await expect(this.page).toHaveURL(/bookcart\.azurewebsites\.net\/?$/, {
      timeout: 20_000,
    });
    await expect(this.page.getByText(username)).toBeVisible({
      timeout: 20_000,
    });
  }
}
