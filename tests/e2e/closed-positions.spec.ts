import { expect, test } from "@playwright/test";

test("filters and restores closed investments and pension compartments independently", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation");
  await nav.getByRole("button", { name: "Investments", exact: true }).click();

  const showInvestments = page.getByRole("checkbox", { name: "Show closed investments" });
  const investment = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Balanced portfolio" }) });
  await expect(showInvestments).toBeChecked();
  await investment.getByRole("button", { name: "Close", exact: true }).click();
  await expect(investment).toHaveClass(/investment-card-closed/);
  const investmentKpis = page.locator(".investment-overview-kpi-grid");
  const kpiValues = await investmentKpis.innerText();
  await showInvestments.focus();
  await page.keyboard.press("Space");
  await expect(investment).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Equity basket" })).toBeVisible();
  expect(await investmentKpis.innerText()).toBe(kpiValues);

  await nav.getByRole("button", { name: "Private Pension", exact: true }).click();
  const showCompartments = page.getByRole("checkbox", { name: "Show closed compartments" });
  const compartment = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Linea Equilibrio" }) });
  await expect(showCompartments).toBeChecked();
  await compartment.getByRole("button", { name: "Close", exact: true }).click();
  await expect(compartment).toHaveClass(/pension-compartment-closed/);
  await page.getByRole("heading", { name: "Fondo Pensione Fideuram" }).click();
  const pensionDetail = page.getByRole("dialog", { name: "Fondo Pensione Fideuram" });
  await expect(pensionDetail.getByRole("row", { name: /Linea Equilibrio/ })).toHaveClass(/pension-compartment-closed/);
  await page.keyboard.press("Escape");

  await showCompartments.uncheck();
  await expect(compartment).toHaveCount(0);
  await page.getByRole("heading", { name: "Fondo Pensione Fideuram" }).click();
  await expect(pensionDetail.getByRole("row", { name: /Linea Equilibrio/ })).toHaveCount(0);
  await expect(pensionDetail.getByRole("row", { name: /Linea Crescita/ })).toBeVisible();
  await page.keyboard.press("Escape");

  await nav.getByRole("button", { name: "Investments", exact: true }).click();
  await expect(showInvestments).not.toBeChecked();
  await showInvestments.check();
  await investment.getByRole("button", { name: "Reopen", exact: true }).click();
  await expect(investment).not.toHaveClass(/investment-card-closed/);
  await nav.getByRole("button", { name: "Private Pension", exact: true }).click();
  await expect(showCompartments).not.toBeChecked();
  await showCompartments.check();
  await expect(compartment).toBeVisible();
});

test("shows Italian empty states and restores closed cards in dark mode", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation");
  await nav.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Italiano", exact: true }).click();
  await page.getByRole("button", { name: "Scuro", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await nav.getByRole("button", { name: "Investimenti", exact: true }).click();
  const showInvestments = page.getByRole("checkbox", { name: "Mostra investimenti chiusi" });
  await showInvestments.uncheck();
  for (const name of ["Equity basket", "Balanced portfolio", "New savings plan"]) {
    const investment = page.getByRole("article").filter({ has: page.getByRole("heading", { name }) });
    await investment.getByRole("button", { name: "Chiudi", exact: true }).click();
    await expect(investment).toHaveCount(0);
  }
  await expect(page.getByText("Nessun investimento aperto.")).toBeVisible();
  await showInvestments.check();
  await expect(page.locator(".investment-card-closed")).toHaveCount(3);

  await nav.getByRole("button", { name: "Pensione Integrativa", exact: true }).click();
  const showCompartments = page.getByRole("checkbox", { name: "Mostra comparti chiusi" });
  await showCompartments.uncheck();
  for (const name of ["Linea Equilibrio", "Linea Crescita", "Linea Valore"]) {
    const compartment = page.getByRole("article").filter({ has: page.getByRole("heading", { name }) });
    await compartment.getByRole("button", { name: "Chiudi", exact: true }).click();
    await expect(compartment).toHaveCount(0);
  }
  await expect(page.getByText("Nessun comparto aperto.")).toBeVisible();
  await showCompartments.check();
  await expect(page.locator("article.pension-compartment-closed")).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1_080);
});
