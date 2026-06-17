import { expect, Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class RegisterPage extends BasePage {
  private readonly firstNameInput = this.page.getByLabel("First name");
  private readonly lastNameInput = this.page.getByLabel("Last name");
  private readonly userNameInput = this.page.getByLabel("User name");
  private readonly passwordInput = this.page.getByLabel("Password", {
    exact: true,
  });
  private readonly confirmPasswordInput =
    this.page.getByLabel("Confirm Password");
  private readonly maleRadio = this.page.getByRole("radio", {
    name: "Male",
    exact: true,
  });
  private readonly registerButton = this.page.getByRole("button", {
    name: "Register",
    exact: true,
  });

  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    const baseUrl =
      process.env.BASE_URL ?? "https://bookcart.azurewebsites.net";
    await this.navigate(`${baseUrl}/register`);
  }

  async registerNewUser(username: string, password: string): Promise<void> {
    const usernameValidationResponse = this.page.waitForResponse(
      (response) => {
        const request = response.request();
        return (
          request.method() === "GET" &&
          response.url().includes("/api/user/validateUserName/")
        );
      },
      { timeout: 15_000 },
    );

    await this.firstNameInput.fill("Play");
    await this.lastNameInput.fill("Wright");
    await this.userNameInput.fill(username);
    await this.userNameInput.press("Tab");
    await usernameValidationResponse;
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(password);
    await this.maleRadio.check();
    await expect(this.registerButton).toBeEnabled({ timeout: 10_000 });
    await this.registerButton.click();
  }

  async test(name: string) : Promise<void> {
    
  }
}
