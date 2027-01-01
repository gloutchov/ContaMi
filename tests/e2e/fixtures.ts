import { test as base } from "@playwright/test";

// The demo contains entries throughout the active year. Ordinary browser
// regressions deliberately use a fixed late-year date rather than depending on
// the runner's wall clock or timezone. setFixedTime leaves timers running.
export const demoDate = new Date("2026-12-30T12:00:00Z");
export const test = base.extend<{ demoClock: void }>({
  demoClock: [async ({ page }, use) => {
    await page.clock.setFixedTime(demoDate);
    await use();
  }, { auto: true }],
});
export { expect } from "@playwright/test";
export type { Locator, Page } from "@playwright/test";
