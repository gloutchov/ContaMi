import { expect, test } from "./fixtures";

for (const date of ["2026-12-31T12:00:00Z", "2027-01-01T12:00:00Z"]) {
  test(`next January card posting stays visible but outside active-year totals (${date.slice(0, 10)})`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(date));
    await page.goto("/");
    await page.getByRole("navigation").getByRole("button", { name: "Settings", exact: true }).click();
    await page.getByRole("button", { name: "English" }).click();
    await page.getByRole("button", { name: "Light" }).click();
    await page.getByRole("navigation").getByRole("button", { name: "Transactions", exact: true }).click();
    const year = await page.evaluate(() => new Date().getFullYear());
    const month = `${year + 1}-01`;
    const balance = page.locator(".transaction-kpi-grid .kpi-card").filter({ hasText: "Account balance (filtered)" }).locator("strong");
    await expect(balance).toBeVisible();
    const original = await balance.innerText();
    await page.getByRole("button", { name: "New transaction" }).click();
    const dialog = page.getByRole("dialog", { name: "New transaction" });
    await dialog.getByLabel("Date", { exact: true }).fill(`${month}-15`);
    await dialog.getByLabel("Description", { exact: true }).fill("Synthetic January card debit");
    await dialog.getByLabel("Category").selectOption({ label: "Groceries" });
    await dialog.getByLabel("Payment method").selectOption({ label: "Carta" });
    await dialog.getByLabel("Amount").fill("120");
    await dialog.getByRole("button", { name: "Save" }).click();
    const row = page.getByRole("row").filter({ hasText: "Synthetic January card debit" });
    await expect(row).toContainText("Later year");
    await expect(balance).toHaveText(original);
    const monthFilter = page.locator(".filter-toolbar").getByRole("combobox", { name: "Month" });
    await monthFilter.selectOption(month);
    await expect(balance).toContainText("€120.00");
    await expect(page.getByRole("row").filter({ hasText: "Salary" })).toHaveCount(0);
    await page.getByRole("button", { name: "Reset filters" }).click();
    await expect(balance).toHaveText(original);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

    await page.getByRole("navigation").getByRole("button", { name: "Settings", exact: true }).click();
    await page.getByRole("button", { name: "Italiano" }).click();
    await page.getByRole("button", { name: "Scuro" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("navigation").getByRole("button", { name: "Transazioni", exact: true }).click();
    await expect(row).toContainText("Anno successivo");
    await page.locator(".filter-toolbar").getByRole("combobox", { name: "Mese" }).selectOption(month);
    await expect(page.locator(".transaction-kpi-grid .kpi-card").filter({ hasText: "Saldo Conto (filtrato)" })).toContainText("120,00");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}
