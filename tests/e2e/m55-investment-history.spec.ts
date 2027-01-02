import { applyFinanceCommand, computeDashboard, createEmptyFinanceData } from "../../src/domain/finance";
import { createRolloverFinanceData } from "../../src/domain/rollover";
import type { ContaMiApi, FinanceSnapshot } from "../../src/shared/contracts";
import { expect, test } from "./fixtures";

// Feed the renderer actual domain rollover output through a synthetic bridge.
// This complements the XLSX/FinanceFileService integration tests; no user files are read.
function rolledSnapshot(): FinanceSnapshot {
  let data = createEmptyFinanceData(2026);
  const id = crypto.randomUUID();
  const partialId = crypto.randomUUID();
  const accountId = crypto.randomUUID();
  data.accounts.push({ id: accountId, name: "Synthetic bank", kind: "bank", currency: "EUR", openingBalance: 5000,
    openedAt: "2026-01-01", active: true, notes: "" });
  for (const [investmentId, name, openedAt] of [[id, "Synthetic complete history", "2026-01-01"], [partialId, "Synthetic partial history", "2025-01-01"]]) {
    data = applyFinanceCommand(data, { type: "addInvestment", value: { id: investmentId, name, kind: "fund", provider: "",
      currency: "EUR", active: true, openedAt, notes: "" } });
  }
  const categoryId = data.categories.find((item) => item.nameIt === "Investimenti")!.id;
  for (const [date, kind, amount, description] of [
    ["2026-01-10", "contribution", 1000, "Synthetic initial payment"],
    ["2026-04-10", "contribution", 200, "Synthetic later payment"],
    ["2026-08-10", "withdrawal", 100, "Synthetic partial withdrawal"],
  ] as const) data = applyFinanceCommand(data, { type: "addInvestmentEntry", value: { id: crypto.randomUUID(), investmentId: id,
    date, kind, amount, description, categoryId, paymentMethodId: data.paymentMethods[0]!.id, accountId, notes: "" } });
  data = applyFinanceCommand(data, { type: "addInvestmentEntry", value: { id: crypto.randomUUID(), investmentId: id,
    date: "2026-12-20", kind: "valuation", amount: 1250, description: "Synthetic closing valuation", notes: "" } });
  data.investmentAnnualSummaries.push({ investmentId: partialId, year: 2025, closingValue: 1250, contributions: 1200, withdrawals: 0,
    closingValueObservedAt: "2025-12-20" });
  data = createRolloverFinanceData(data);
  data = applyFinanceCommand(data, { type: "addInvestmentEntry", value: { id: crypto.randomUUID(), investmentId: id,
    date: "2027-01-02", kind: "valuation", amount: 1350, description: "Synthetic new-year valuation", notes: "" } });
  return { data, metrics: computeDashboard(data), workbookConfigured: true, workbookDisplayName: "M55 synthetic.xlsx" };
}

for (const language of ["it", "en"] as const) {
  test(`investment history after real domain rollover (${language})`, async ({ page }, testInfo) => {
    const italian = language === "it";
    const theme = italian ? "dark" : "light";
    const snapshot = rolledSnapshot();
    await page.clock.setFixedTime(new Date("2027-01-02T12:00:00Z"));
    await page.addInitScript(({ snapshot, language, theme }) => {
      window.contami = {
        getSnapshot: async () => snapshot,
        getSettings: async () => ({ language, theme, workbookFormat: "excel" }),
        getCapabilities: async () => ({ platform: "darwin", systemLanguage: language, systemTheme: theme, numbersAvailable: false }),
      } as ContaMiApi;
    }, { snapshot, language, theme });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await page.getByRole("navigation").getByRole("button", { name: italian ? "Investimenti" : "Investments", exact: true }).click();
    await page.getByRole("heading", { name: "Synthetic complete history" }).click();
    const detail = page.getByRole("dialog", { name: "Synthetic complete history" });
    const facts = detail.locator(".investment-movement-facts");
    await expect(facts.locator("span").filter({ hasText: italian ? "Capitale iniziale investito" : "Initial invested capital" })).toContainText(italian ? "1000,00" : "€1,000.00");
    await expect(facts.locator("span").filter({ hasText: italian ? "Versamenti successivi" : "Subsequent contributions" })).toContainText(italian ? "200,00" : "€200.00");
    await expect(facts.locator("span").filter({ hasText: italian ? "Liquidazioni totali" : "Total liquidations" })).toContainText(italian ? "100,00" : "€100.00");
    for (const description of ["Synthetic initial payment", "Synthetic later payment", "Synthetic partial withdrawal", "Synthetic closing valuation"]) {
      const row = detail.getByRole("row").filter({ hasText: description });
      await expect(row).toContainText(italian ? "Storico (sola lettura)" : "History (read only)");
      await expect(row.getByRole("button")).toHaveCount(0);
    }
    const scope = detail.getByRole("combobox", { name: italian ? "Periodo dello storico" : "History period" });
    await scope.selectOption("current");
    await expect(detail.getByRole("row").filter({ hasText: "Synthetic initial payment" })).toHaveCount(0);
    await expect(detail.getByRole("row").filter({ hasText: "Synthetic new-year valuation" })).toBeVisible();
    await scope.selectOption("past");
    await expect(detail.getByRole("row").filter({ hasText: "Synthetic new-year valuation" })).toHaveCount(0);
    await expect(detail.getByRole("row").filter({ hasText: "Synthetic closing valuation" })).toBeVisible();
    await expect(detail.getByRole("combobox", { name: italian ? "Mese" : "Month" }).locator('option[value="2026-04"]')).toHaveCount(1);
    await detail.screenshot({ path: testInfo.outputPath("synthetic-complete-investment-history.png") });
    await page.keyboard.press("Escape");
    await page.getByRole("heading", { name: "Synthetic partial history" }).click();
    const partial = page.getByRole("dialog", { name: "Synthetic partial history" });
    await expect(partial.locator(".investment-movement-facts span").filter({ hasText: italian ? "Capitale iniziale investito" : "Initial invested capital" })).toContainText(italian ? "Non determinabile" : "Unknown");
    await expect(partial).toContainText(italian ? "Storico parziale" : "Partial history");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}
