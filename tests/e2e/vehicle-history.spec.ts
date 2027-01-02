import { expect, test } from "./fixtures";

for (const language of ["it", "en"] as const) {
  test(`retired vehicles remain visible as history, not selectable for new readings (${language})`, async ({ page }) => {
    const italian = language === "it";
    await page.goto("/");
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("button", { name: italian ? "Italiano" : "English" }).click();
    await page.getByRole("button", { name: italian ? "Scuro" : "Light" }).click();
    await page.getByRole("navigation").getByRole("button", { name: italian ? "Automobile" : "Vehicles", exact: true }).click();
    const old = page.locator("article.entity-card").filter({ has: page.getByRole("heading", { name: "Previous demo car" }) });
    const newReading = italian ? "Nuova spesa / rilevazione" : "New cost / reading";
    await expect(old.getByText(italian ? "Chiuso" : "Closed", { exact: true })).toBeVisible();
    await old.getByRole("heading").click();
    const oldDetail = page.getByRole("dialog", { name: "Previous demo car" });
    await expect(oldDetail.getByRole("button", { name: newReading })).toHaveCount(0);
    await expect(oldDetail.locator(".vehicle-history").first().getByRole("img", { name: /Previous demo car.*Current demo car/ })).toBeVisible();
    await page.keyboard.press("Escape");
    const current = page.locator("article.entity-card").filter({ has: page.getByRole("heading", { name: "Current demo car" }) });
    await current.getByRole("button", { name: newReading }).click();
    const form = page.getByRole("dialog", { name: newReading });
    const picker = form.getByRole("combobox", { name: italian ? "Automobile" : "Vehicle", exact: true });
    await expect(picker.locator("option")).toHaveText(["Current demo car"]);
    await expect(picker).not.toContainText("Previous demo car");
  });
}
