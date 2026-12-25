import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SettingsService } from "../../src/infrastructure/settings/SettingsService";

const directories: string[] = [];
afterEach(async () => { await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true }))); });

describe("SettingsService", () => {
  it("uses conservative defaults and persists validated preferences", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-settings-")); directories.push(directory);
    const service = new SettingsService(directory);
    expect(await service.get()).toMatchObject({ language: "system", theme: "system", workbookFormat: "excel" });
    await service.update({ language: "it", theme: "dark" });
    expect(await service.get()).toMatchObject({ language: "it", theme: "dark", workbookFormat: "excel" });
  });

  it("preserves simultaneous preferences and workbook activation updates", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-settings-activation-"));
    directories.push(directory);
    const settings = new SettingsService(directory);
    const workbookPath = path.join(directory, "Synthetic-2027.contami.xlsx");
    const numbersMirrorPath = path.join(directory, "Synthetic-2027.numbers");
    await Promise.all([
      settings.update({ language: "it" }),
      settings.update({ workbookFormat: "numbers", workbookPath, numbersMirrorPath }),
      settings.update({ theme: "dark" }),
    ]);
    expect(await settings.get()).toEqual({ language: "it", theme: "dark", workbookFormat: "numbers", workbookPath, numbersMirrorPath });
  });
});
