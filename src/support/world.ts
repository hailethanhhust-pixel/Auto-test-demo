import { World, IWorldOptions, setWorldConstructor } from "@cucumber/cucumber";
import { Browser, BrowserContext, Page } from "@playwright/test";
import { BrowserManager } from "./browser-manager";

export interface ICustomWorld extends World {
  browser: Browser;
  context: BrowserContext;
  page: Page;
  testData: Record<string, string>;
}

export class CustomWorld extends World implements ICustomWorld {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  testData: Record<string, string> = {};

  constructor(options: IWorldOptions) {
    super(options);
  }

  async init(): Promise<void> {
    const headless = process.env.HEADLESS !== "false";
    const browserName =
      (process.env.BROWSER as "chromium" | "firefox" | "webkit") ?? "chromium";

    await BrowserManager.launchBrowser(browserName, headless);

    this.browser = BrowserManager.getBrowser();
    this.context = BrowserManager.getContext();
    this.page = BrowserManager.getPage();
    this.testData = {};
  }

  async teardown(): Promise<void> {
    await BrowserManager.closeBrowser();
  }
}

setWorldConstructor(CustomWorld);
