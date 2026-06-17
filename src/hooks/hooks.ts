import {
  Before,
  After,
  BeforeAll,
  AfterAll,
  Status,
  setDefaultTimeout,
} from "@cucumber/cucumber";
import { CustomWorld } from "../support/world";

setDefaultTimeout(60 * 1000); // 60 second timeout per step for live-site stability

BeforeAll(async function () {
  // Global setup before all tests
});

Before(async function (this: CustomWorld) {
  await this.init();
});

After(async function (this: CustomWorld, scenario) {
  if (scenario.result?.status === Status.FAILED) {
    const screenshot = await this.page.screenshot({ type: "png" });
    this.attach(screenshot, "image/png");
  }

  const holdMs = Number(process.env.HOLD_BROWSER_MS ?? "0");
  if (Number.isFinite(holdMs) && holdMs > 0) {
    await this.page.waitForTimeout(holdMs);
  }

  await this.teardown();
});

AfterAll(async function () {
  // Global teardown after all tests
});
