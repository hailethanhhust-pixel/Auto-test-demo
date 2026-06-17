import {
  Browser,
  BrowserContext,
  Page,
  chromium,
  firefox,
  webkit,
} from "@playwright/test";

export type BrowserName = "chromium" | "firefox" | "webkit";

export class BrowserManager {
  private static browser: Browser;
  private static context: BrowserContext;
  private static page: Page;

  static async launchBrowser(
    browserName: BrowserName = "chromium",
    headless = true,
  ): Promise<void> {
    const slowMoMs = Number(process.env.SLOW_MO ?? "0");

    const browserType =
      browserName === "firefox"
        ? firefox
        : browserName === "webkit"
          ? webkit
          : chromium;

    this.browser = await browserType.launch({
      headless,
      slowMo: Number.isFinite(slowMoMs) ? slowMoMs : 0,
    });

    this.context = await this.browser.newContext({
      viewport: { width: 1280, height: 720 },
      ignoreHTTPSErrors: true,
    });

    this.page = await this.context.newPage();
  }

  static getBrowser(): Browser {
    return this.browser;
  }

  static getContext(): BrowserContext {
    return this.context;
  }

  static getPage(): Page {
    return this.page;
  }

  static async closeBrowser(): Promise<void> {
    await this.context?.close();
    await this.browser?.close();
  }
}
