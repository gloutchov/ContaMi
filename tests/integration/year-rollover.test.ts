import { createHash } from "node:crypto";
import { link, mkdir, mkdtemp, readFile, readdir, realpath, rename, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { dialog } from "electron";
import ExcelJS from "exceljs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { applyFinanceCommand, createAnnualSummary, createEmptyFinanceData } from "../../src/domain/finance";
import { SettingsService } from "../../src/infrastructure/settings/SettingsService";
import { ExcelWorkbookRepository } from "../../src/infrastructure/spreadsheet/ExcelWorkbookRepository";
import { NumbersMirrorService } from "../../src/infrastructure/spreadsheet/NumbersMirrorService";
import { FinanceFileService } from "../../src/main/services/FinanceFileService";

vi.mock("electron", () => ({ dialog: { showSaveDialog: vi.fn() } }));
vi.mock("node:fs/promises", async (importOriginal) => {
  const fs = await importOriginal<typeof import("node:fs/promises")>();
  return { ...fs, link: vi.fn(fs.link), rename: vi.fn(fs.rename), rm: vi.fn(fs.rm) };
});
const fs = await vi.importActual<typeof import("node:fs/promises")>("node:fs/promises");
const directories: string[] = [];
afterEach(async () => {
  vi.resetAllMocks();
  await Promise.all(directories.splice(0).map((directory) => fs.rm(directory, { recursive: true, force: true })));
});

async function hash(filePath: string) {
  return createHash("sha256").update(await readFile(filePath)).digest("hex");
}

function syntheticYear() {
  let data = createEmptyFinanceData(2026);
  data.accounts.push({
    id: crypto.randomUUID(), name: "Synthetic bank", kind: "bank", currency: "EUR", openingBalance: 500,
    active: true, openedAt: "2026-01-01", notes: "",
  });
  const timestamp = "2026-01-01T12:00:00.000Z";
  for (const [kind, amount] of [["income", 170], ["expense", 30]] as const) {
    data = applyFinanceCommand(data, { type: "addTransaction", value: {
      id: crypto.randomUUID(), date: "2026-01-01", description: "Synthetic transaction", kind, amount,
      categoryId: data.categories.find((item) => item.kind === kind)!.id,
      accountId: data.accounts[0]!.id, paymentMethodId: data.paymentMethods[0]!.id, currency: "EUR",
      planned: false, shared: false, notes: "", createdAt: timestamp, updatedAt: timestamp,
    } });
  }
  return applyFinanceCommand(data, { type: "addRecurringItem", value: {
    id: crypto.randomUUID(), name: "Synthetic service", kind: "service", direction: "expense", amount: 25,
    frequency: "monthly", nextDueDate: "2026-12-01", active: true, notes: "",
    categoryId: data.categories.find((item) => item.kind === "expense")!.id,
    paymentMethodId: data.paymentMethods[0]!.id, accountId: data.accounts[0]!.id,
  } });
}

async function setup(format: "excel" | "numbers" = "excel", loadSnapshot = true) {
  const root = await mkdtemp(path.join(tmpdir(), "contami-rollover-test-"));
  directories.push(root);
  const directory = await realpath(root);
  const source = path.join(directory, format === "numbers" ? "Bilancio-2026.contami.xlsx" : "Bilancio-2026.xlsx");
  const sourceMirror = format === "numbers" ? path.join(directory, "Bilancio-2026.numbers") : undefined;
  const target = path.join(directory, format === "numbers" ? "Bilancio-2027.contami.xlsx" : "Bilancio-2027.xlsx");
  const targetMirror = format === "numbers" ? path.join(directory, "Bilancio-2027.numbers") : undefined;
  const repository = new ExcelWorkbookRepository();
  const settings = new SettingsService(directory);
  const settingsPath = path.join(directory, "settings.json");
  const mirror = new NumbersMirrorService(path.join(directory, "synthetic-mirror.applescript"));
  const mirrorMock = vi.spyOn(mirror, "mirror").mockImplementation(async (_input, output) => {
    await writeFile(output, "Synthetic Numbers output");
  });
  const service = new FinanceFileService({} as never, settings, repository, mirror);
  const data = syntheticYear();
  await repository.save(source, data);
  if (sourceMirror) await writeFile(sourceMirror, "Synthetic 2026 Numbers archive");
  await settings.update({ workbookFormat: format, workbookPath: source, numbersMirrorPath: sourceMirror });
  const sourceHash = await hash(source);
  const mirrorHash = sourceMirror && await hash(sourceMirror);
  const settingsHash = await hash(settingsPath);
  const before = loadSnapshot ? await service.snapshot() : undefined;
  const choose = (filePath: string) => vi.mocked(dialog.showSaveDialog).mockResolvedValue({ canceled: false, filePath });
  choose(targetMirror ?? target);
  async function expectSourceIntact() {
    expect(await hash(source)).toBe(sourceHash);
    if (sourceMirror) expect(await hash(sourceMirror)).toBe(mirrorHash);
  }
  async function expect2026() {
    await expectSourceIntact();
    expect(await hash(settingsPath)).toBe(settingsHash);
    if (before) expect(await service.snapshot()).toEqual(before);
    expect((await settings.get()).workbookPath).toBe(source);
  }
  async function expect2027(filePath = target) {
    await expectSourceIntact();
    const next = await service.snapshot();
    expect(next.data.meta.activeYear).toBe(2027);
    expect(next.metrics).toMatchObject({ liquidBalance: 640, yearIncome: 0, yearExpenses: 0 });
    expect(next.data.accounts[0]!.openingBalance).toBe(640);
    expect(next.data.transactions).toHaveLength(12);
    expect(next.data.transactions.every((tx) => tx.planned && tx.date.startsWith("2027"))).toBe(true);
    expect(next.data.annualSummaries).toEqual([createAnnualSummary(data)]);
    expect(next.data.annualSummaries[0]).toMatchObject({ year: 2026, income: 170, expenses: 30, liquidBalance: 640 });
    expect(await repository.load(filePath)).toEqual(next.data);
    expect((await settings.get()).workbookPath).toBe(filePath);
    const restarted = new FinanceFileService({} as never, settings, repository, mirror);
    expect(await restarted.snapshot()).toEqual(next);
  }
  return { directory, source, sourceMirror, target, targetMirror, settings, settingsPath, repository, service, mirrorMock, choose, expect2026, expect2027 };
}

describe("safe year rollover", () => {
  it.each(["excel", "numbers"] as const)("reconciles an actual XLSX round trip in %s mode (Numbers adapter simulated)", async (format) => {
    const test = await setup(format);
    if (test.targetMirror) {
      test.mirrorMock.mockImplementationOnce(async (input, output, options) => {
        await expect(test.repository.load(input)).resolves.toMatchObject({ meta: { activeYear: 2027 } });
        expect(options).toEqual({ verify: true });
        expect((await test.settings.get()).workbookPath).toBe(test.source);
        await expect(readFile(test.target)).rejects.toMatchObject({ code: "ENOENT" });
        await writeFile(output, "Synthetic verified Numbers mirror");
      });
    }
    await expect(test.service.rollover()).resolves.toMatchObject({ year: 2027, archivedPath: test.sourceMirror ?? test.source });
    await test.expect2027();
    if (test.targetMirror) {
      expect(await readFile(test.targetMirror, "utf8")).toBe("Synthetic verified Numbers mirror");
      expect((await test.settings.get()).numbersMirrorPath).toBe(test.targetMirror);
    }
    expect(await readdir(test.directory)).not.toContainEqual(expect.stringMatching(/^\.contami-rollover-|\.contami\.lock$/));
  });

  it.each(["archive", "source", "hard link", "directory alias", "dangling symlink", "sidecar", "mirror directory"])(
    "refuses an occupied destination (%s) before staging", async (scenario) => {
      const test = await setup(scenario === "sidecar" || scenario === "mirror directory" ? "numbers" : "excel");
      let destination = test.targetMirror ?? test.target;
      let occupied = test.target;
      if (scenario === "source") {
        destination = occupied = test.source;
      } else if (scenario === "hard link") {
        await link(test.source, occupied);
      } else if (scenario === "directory alias") {
        const alias = path.join(test.directory, "parent-alias");
        await symlink(test.directory, alias, process.platform === "win32" ? "junction" : "dir");
        destination = path.join(alias, path.basename(test.source));
        occupied = test.source;
      } else if (scenario === "dangling symlink") {
        // Junctions work without symlink privileges on Windows; their target may be absent.
        await symlink(path.join(test.directory, "unused"), occupied, process.platform === "win32" ? "junction" : "file");
      } else if (scenario === "mirror directory") {
        occupied = test.targetMirror!;
        await mkdir(occupied);
      } else {
        await fs.copyFile(test.source, occupied);
      }
      const before = await fs.lstat(occupied);
      const fileHash = before.isFile() ? await hash(occupied) : undefined;
      test.choose(destination);
      await expect(test.service.rollover()).rejects.toThrow("ROLLOVER_DESTINATION_EXISTS");
      await test.expect2026();
      expect(test.mirrorMock).not.toHaveBeenCalled();
      expect(await fs.lstat(occupied)).toMatchObject({ ino: before.ino, size: before.size, mtimeMs: before.mtimeMs });
      if (fileHash) expect(await hash(occupied)).toBe(fileHash);
      if (scenario === "sidecar") await expect(fs.lstat(destination)).rejects.toMatchObject({ code: "ENOENT" });
      if (scenario === "mirror directory") await expect(fs.lstat(test.target)).rejects.toMatchObject({ code: "ENOENT" });
    },
  );

  it.each(["excel", "numbers"] as const)("preserves a %s destination created in the final commit window", async (format) => {
    const test = await setup(format);
    const destination = test.targetMirror ?? test.target;
    vi.mocked(link).mockImplementation(async (staged, target) => {
      if (target === destination) await fs.copyFile(test.source, target, fs.constants.COPYFILE_EXCL);
      return fs.link(staged, target);
    });
    await expect(test.service.rollover()).rejects.toThrow(format === "excel"
      ? "ROLLOVER_DESTINATION_EXISTS"
      : "ROLLOVER_DESTINATION_EXISTS_WITH_COPY");
    expect(await hash(destination)).toBe(await hash(test.source));
    await test.expect2026();
    if (test.targetMirror) expect((await test.repository.load(test.target)).meta.activeYear).toBe(2027);
  });

  it("leaves a failed mirror inactive, then retries the same name and activates 2027", async () => {
    const test = await setup("numbers");
    test.mirrorMock.mockImplementationOnce(async (_input, output) => {
      await writeFile(output, "Partial synthetic output");
      throw new Error("Injected mirror failure");
    });
    await expect(test.service.rollover()).rejects.toThrow("ROLLOVER_MIRROR_FAILED");
    await test.expect2026();
    for (const file of [test.target, test.targetMirror!]) {
      await expect(fs.lstat(file)).rejects.toMatchObject({ code: "ENOENT" });
    }
    await expect(test.service.rollover()).resolves.toMatchObject({ year: 2027 });
    await test.expect2027();
  });

  it("refuses publication on a filesystem without hard links, without using a replacing fallback", async () => {
    const test = await setup();
    vi.mocked(link).mockRejectedValueOnce(Object.assign(new Error("Hard links unsupported"), { code: "EOPNOTSUPP" }));
    await expect(test.service.rollover()).rejects.toThrow("ROLLOVER_CREATE_FAILED");
    await test.expect2026();
    await expect(fs.lstat(test.target)).rejects.toMatchObject({ code: "ENOENT" });
    await expect(test.service.rollover()).resolves.toMatchObject({ year: 2027 });
    await test.expect2027();
  });

  it("detects a changed source after mirror preparation and leaves the external edit intact", async () => {
    const test = await setup("numbers");
    const updated = await test.repository.load(test.source);
    updated.accounts[0]!.notes = "Synthetic external edit";
    let updatedHash: string | undefined;
    test.mirrorMock.mockImplementationOnce(async (_input, output) => {
      await test.repository.save(test.source, updated);
      updatedHash = await hash(test.source);
      await writeFile(output, "Synthetic mirror");
    });
    await expect(test.service.rollover()).rejects.toThrow("WORKBOOK_CHANGED_EXTERNALLY");
    expect(await hash(test.source)).toBe(updatedHash);
    expect((await test.settings.get()).workbookPath).toBe(test.source);
    expect((await test.service.snapshot()).metrics).toMatchObject({ liquidBalance: 640, yearIncome: 170, yearExpenses: 30 });
    for (const file of [test.target, test.targetMirror!]) {
      await expect(fs.lstat(file)).rejects.toMatchObject({ code: "ENOENT" });
    }
  });

  it.each(["settings", "cleanup"] as const)("keeps verified copies on %s failure and retries safely", async (failure) => {
    const test = await setup("numbers");
    if (failure === "settings") {
      vi.mocked(rename).mockImplementation(async (from, to) => {
        if (to === test.settingsPath) throw Object.assign(new Error("Injected settings commit failure"), { code: "EACCES" });
        return fs.rename(from, to);
      });
    } else {
      vi.mocked(rm).mockImplementation(async (target, options) => {
        if (path.basename(String(target)).startsWith(".contami-rollover-")) throw new Error("Injected cleanup failure");
        return fs.rm(target, options);
      });
    }
    await expect(test.service.rollover()).rejects.toThrow("ROLLOVER_COPY_NOT_ACTIVATED");
    await test.expect2026();
    const savedHash = await hash(test.target);
    const savedMirrorHash = await hash(test.targetMirror!);
    expect((await test.repository.load(test.target)).meta.activeYear).toBe(2027);
    expect((await readdir(test.directory)).some((entry) => entry.startsWith("settings.json.tmp-"))).toBe(false);

    vi.mocked(rename).mockReset();
    vi.mocked(rm).mockReset();
    await expect(test.service.rollover()).rejects.toThrow("ROLLOVER_DESTINATION_EXISTS");
    await test.expect2026();
    test.choose(path.join(test.directory, "Retry-2027.numbers"));
    await expect(test.service.rollover()).resolves.toMatchObject({ year: 2027 });
    await test.expect2027(path.join(test.directory, "Retry-2027.contami.xlsx"));
    expect(await hash(test.target)).toBe(savedHash);
    expect(await hash(test.targetMirror!)).toBe(savedMirrorHash);
  });

  it("blocks overlapping rollover and workbook changes while the destination is being chosen", async () => {
    const test = await setup();
    const selection = Promise.withResolvers<Electron.SaveDialogReturnValue>();
    vi.mocked(dialog.showSaveDialog).mockReturnValueOnce(selection.promise);
    const first = test.service.rollover();
    try {
      await expect(test.service.rollover()).rejects.toThrow("ROLLOVER_BUSY");
      await expect(test.service.recoverStaleLock()).rejects.toThrow("ROLLOVER_BUSY");
    } finally {
      selection.resolve({ canceled: false, filePath: test.target });
      await first;
    }
    await test.expect2027();
  });

  it("leaves repairable data in an unopened source byte-for-byte intact", async () => {
    const test = await setup("excel", false);
    const original = new ExcelJS.Workbook();
    await original.xlsx.readFile(test.source);
    const tx = original.getWorksheet("Transactions")!;
    tx.getCell("A3").value = tx.getCell("A2").value;
    await original.xlsx.writeFile(test.source);
    const hashToPreserve = await hash(test.source);
    await expect(test.service.rollover()).resolves.toMatchObject({ year: 2027 });
    expect(await hash(test.source)).toBe(hashToPreserve);
    expect((await test.service.snapshot()).data.annualSummaries).toEqual([
      expect.objectContaining({ year: 2026, income: 170, expenses: 30, liquidBalance: 640 }),
    ]);
  });
});
