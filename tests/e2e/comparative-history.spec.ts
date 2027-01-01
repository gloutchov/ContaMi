import { expect, test } from "./fixtures";

for (const language of ["it", "en"] as const) {
  test(`relative colours across compact charts (${language})`, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    const italian = language === "it";
    await page.goto("/");
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("button", { name: italian ? "Italiano" : "English" }).click();
    await page.getByRole("button", { name: italian ? "Scuro" : "Light" }).click();
    await page.getByRole("navigation").getByRole("button", { name: italian ? "Panoramica" : "Overview", exact: true }).click();
    const categories = page.locator(".category-bars");
    await expect(categories.locator(".trend-cost-economical")).not.toHaveCount(0);
    await expect(categories.locator(".trend-cost-moderate")).not.toHaveCount(0);
    await expect(categories.locator(".trend-cost-expensive")).not.toHaveCount(0);
    await expect(categories.locator("linearGradient")).toHaveCount(0);
    await page.getByRole("navigation").getByRole("button", { name: italian ? "Immobili" : "Properties", exact: true }).click();
    await page.getByRole("heading", { name: "City apartment" }).click();
    const dialog = page.getByRole("dialog", { name: "City apartment" });
    const year = await page.evaluate(() => new Date().getFullYear());
    const heatingButton = italian ? "Lettura Riscaldamento" : "Heating reading";
    for (const [offset, total] of [[2, "130"], [1, "90"], [0, "110"]] as const) {
      await dialog.getByRole("button", { name: heatingButton }).click();
      const form = page.getByRole("dialog", { name: heatingButton });
      const readingYear = year - offset;
      // Use explicit historical period and observation dates in the synthetic demo.
      await form.getByLabel(italian ? "Inizio periodo" : "Period start").fill(`${readingYear}-01-01`);
      await form.getByLabel(italian ? "Fine periodo" : "Period end").fill(`${readingYear}-12-31`);
      await form.getByLabel(italian ? "Data lettura" : "Reading date").fill(`${readingYear}-12-31`);
      await form.getByLabel(italian ? "Costo complessivo" : "Total cost").fill(total);
      await form.getByRole("button", { name: italian ? "Salva" : "Save" }).click();
      await expect(dialog).toBeVisible();
    }
    const costs = dialog.locator(".utility-cost-charts");
    const heating = costs.locator("article").filter({ hasText: italian ? "Riscaldamento condominiale" : "Condominium heating" });
    await expect(heating.locator(".trend-cost-expensive")).toHaveCount(1);
    await expect(heating.locator(".trend-cost-economical")).toHaveCount(1);
    await expect(heating.locator(".trend-cost-moderate")).toHaveCount(1);
    await expect(heating.locator(".trend-column")).toHaveCount(3);
    expect(await heating.locator(".trend-fill").evaluateAll((bars) => bars.map((bar) => getComputedStyle(bar).fill))).toEqual(["rgb(223, 83, 83)", "rgb(39, 167, 108)", "rgb(237, 148, 43)"]);
    await costs.screenshot({ path: testInfo.outputPath("synthetic-utility-costs.png") });
    await expect(costs.locator(".trend-bars")).not.toHaveCount(0);
    await expect(costs.locator(".trend-cost-economical")).not.toHaveCount(0);
    await expect(costs.locator(".trend-cost-expensive")).not.toHaveCount(0);
    await expect(costs.locator("linearGradient")).toHaveCount(0);
    const consumption = dialog.locator(".utility-history");
    await expect(consumption.locator(".trend-cost-economical")).not.toHaveCount(0);
    await expect(consumption.locator(".trend-cost-expensive")).not.toHaveCount(0);
    await expect(consumption.locator("linearGradient")).toHaveCount(0);
    expect(await costs.locator(".trend-fill").first().evaluate((bar) => getComputedStyle(bar).fill)).toMatch(/^rgb\(/);
    await expect(dialog.locator(".trend-bars [style]")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.keyboard.press("Escape");
    await page.getByRole("heading", { name: "Rental apartment" }).click();
    const rental = page.getByRole("dialog", { name: "Rental apartment" });
    await expect(rental.locator(".history-chart").first()).toBeVisible();
    await expect(rental.locator(".trend-bars")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await page.getByRole("navigation").getByRole("button", { name: italian ? "Automobile" : "Vehicles", exact: true }).click();
    await page.getByRole("heading", { name: "Current demo car" }).click();
    await expect(page.locator(".vehicle-history .trend-bars .trend-cost-economical")).not.toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
