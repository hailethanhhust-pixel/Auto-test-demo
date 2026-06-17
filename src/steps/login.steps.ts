import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../support/world";
import { LoginPage } from "../pages/login-page";
import { RegisterPage } from "../pages/register-page";

let loginPage: LoginPage;
let registerPage: RegisterPage;

Given("I am on the login page", async function (this: CustomWorld) {
  loginPage = new LoginPage(this.page);
  await loginPage.open();
});

Given("I am on the register page", async function (this: CustomWorld) {
  registerPage = new RegisterPage(this.page);
  loginPage = new LoginPage(this.page);
  await registerPage.open();
});

When(
  "I enter username {string}",
  async function (this: CustomWorld, username: string) {
    await loginPage.enterUsername(username);
  },
);

When(
  "I enter password {string}",
  async function (this: CustomWorld, password: string) {
    await loginPage.enterPassword(password);
  },
);

When("I click the login button", async function (this: CustomWorld) {
  await loginPage.clickLogin();
});

When("I register a new random user", async function (this: CustomWorld) {
  const uniqueId = Date.now();
  const createdUsername = `pwuser${uniqueId}`;
  const createdPassword = "Pass@123";
  const createdFirstName = "Play";
  const createdLastName = "Wright";
  const createdGender = "Male";
  const createdUserTypeId = "2";

  this.testData.createdUsername = createdUsername;
  this.testData.createdPassword = createdPassword;
  this.testData.createdFirstName = createdFirstName;
  this.testData.createdLastName = createdLastName;
  this.testData.createdGender = createdGender;
  this.testData.createdUserTypeId = createdUserTypeId;

  await registerPage.registerNewUser(createdUsername, createdPassword);

  await expect(this.page).toHaveURL(/\/login$/, { timeout: 45_000 });
});

Then("I should be on the login page", async function (this: CustomWorld) {
  await expect(this.page).toHaveURL(/\/login$/);
});

Then(
  "I should see an error message {string}",
  async function (this: CustomWorld, message: string) {
    await loginPage.assertErrorMessage(message);
  },
);
