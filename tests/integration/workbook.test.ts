import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import ExcelJS from "exceljs";
import { afterEach, describe, expect, it } from "vitest";
import { applyFinanceCommand, computeDashboard, createEmptyFinanceData } from "../../src/domain/finance";
import { heatingCostsByYear, heatingReadingsForProperty } from "../../src/domain/propertyHeating";
import { createRolloverFinanceData } from "../../src/domain/rollover";
import { investmentUnitBalance, portfolioValues } from "../../src/domain/investments";
import { workbookBackupDirectory } from "../../src/infrastructure/spreadsheet/WorkbookBackups";
import { ExcelWorkbookRepository } from "../../src/infrastructure/spreadsheet/ExcelWorkbookRepository";
import { WORKBOOK_TABLES_V3, WORKBOOK_TABLES_V4, WORKBOOK_TABLES_V7, WORKBOOK_TABLES_V13, WORKBOOK_TABLES_V14 } from "../../src/infrastructure/spreadsheet/workbookSchema";

const directories: string[] = [];
afterEach(async () => { await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true }))); });

function withoutId(value: object): Record<string, unknown> {
  return Object.fromEntries(Object.entries(value).filter(([key]) => key !== "id"));
}

describe("ExcelWorkbookRepository", () => {
  it("loads historical annual heating totals without reading metadata and retains every year on rollover", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-heating-history-")); directories.push(directory);
    const file = path.join(directory, "synthetic.xlsx");
    const nextFile = path.join(directory, "synthetic-next.xlsx");
    const repository = new ExcelWorkbookRepository();
    const data = createEmptyFinanceData(2026);
    const propertyId = crypto.randomUUID();
    data.properties.push({ id: propertyId, name: "Synthetic residence", kind: "apartment", usage: "residence", ownershipShare: 1, purchasePrice: 100_000, active: true, notes: "" });
    const before = computeDashboard(data);
    data.propertyHeatingReadings = Array.from({ length: 10 }, (_, index) => {
      const year = 2017 + index;
      const totalCost = 100 + 10 * index + 0.25;
      return { id: crypto.randomUUID(), propertyId, periodStart: `${year}-01-01`, periodEnd: `${year}-12-31`, totalCost,
        ...(index % 2 === 0 ? { involuntaryCost: 30, voluntaryCost: totalCost - 30 } : {}),
        ...(year === 2026 ? { readingDate: "2026-12-20", measurementMode: "period_consumption" as const } : {}) };
    });
    await repository.save(file, data);
    const original = await readFile(file);
    const opened = await repository.loadWithUuidRepair(file, { persistRepairs: false });
    expect(opened.data.propertyHeatingReadings).toEqual(data.propertyHeatingReadings);
    expect(computeDashboard(opened.data)).toEqual(before);
    expect(opened.data.transactions).toEqual(data.transactions);
    const annual = heatingCostsByYear(heatingReadingsForProperty(opened.data, propertyId));
    expect(annual).toEqual(data.propertyHeatingReadings.map((reading) => ({ year: Number(reading.periodEnd.slice(0, 4)), value: reading.totalCost })));
    const next = createRolloverFinanceData(opened.data);
    await repository.save(nextFile, next);
    expect((await repository.load(nextFile)).propertyHeatingReadings).toEqual(data.propertyHeatingReadings);
    expect(await readFile(file)).toEqual(original);
  });

  it("migrates schema v16 to an empty heating table and round-trips the period readings", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-heating-")); directories.push(directory);
    const filePath = path.join(directory, "synthetic.xlsx");
    const repository = new ExcelWorkbookRepository();
    const data = createEmptyFinanceData(2026);
    const propertyId = crypto.randomUUID();
    data.properties.push({ id: propertyId, name: "Synthetic residence", kind: "apartment", usage: "residence",
      ownershipShare: 1, purchasePrice: 200_000, active: true, notes: "" });
    await repository.save(filePath, data);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    workbook.getWorksheet("_Meta")!.getCell("B2").value = 16;
    workbook.removeWorksheet(workbook.getWorksheet("Property Heating Readings")!.id);
    await workbook.xlsx.writeFile(filePath);
    const before = await readFile(filePath);

    const migrated = await repository.loadWithUuidRepair(filePath);
    expect(migrated.migratedSchema).toBe(true);
    expect(migrated.data.propertyHeatingReadings).toEqual([]);
    expect(migrated.data.properties).toEqual(data.properties);
    const backupDirectory = workbookBackupDirectory(filePath);
    const backups = await readdir(backupDirectory);
    const backupContents = await Promise.all(backups.filter((name) => name.endsWith(".xlsx"))
      .map((name) => readFile(path.join(backupDirectory, name))));
    expect(backupContents).toContainEqual(before);
    expect((await repository.loadWithUuidRepair(filePath)).migratedSchema).toBe(false);

    const totalOnly = { id: crypto.randomUUID(), propertyId, periodStart: "2025-01-01", periodEnd: "2025-12-31",
      readingDate: "2026-01-15", measurementMode: "period_consumption" as const, totalCost: 550.1 };
    const withSplit = { id: crypto.randomUUID(), propertyId, periodStart: "2026-01-01", periodEnd: "2026-12-31",
      readingDate: "2027-01-08", measurementMode: "meter_reading" as const, totalCost: 375.25, voluntaryCost: 375.25, involuntaryCost: 0 };
    const updated = applyFinanceCommand(migrated.data, { type: "addPropertyHeatingReading", value: totalOnly });
    const final = applyFinanceCommand(updated, { type: "addPropertyHeatingReading", value: withSplit });
    await repository.save(filePath, final, migrated.revision);
    const reopened = await repository.load(filePath);
    expect(reopened.propertyHeatingReadings).toEqual([totalOnly, withSplit]);
    expect(reopened.transactions).toEqual(data.transactions);
    expect(reopened.propertyEntries).toEqual(data.propertyEntries);
  });

  it("preserves annual amounts from the v17 preview without inventing reading details", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-heating-v17-")); directories.push(directory);
    const filePath = path.join(directory, "synthetic.xlsx");
    const repository = new ExcelWorkbookRepository();
    const data = createEmptyFinanceData(2026);
    const propertyId = crypto.randomUUID();
    const id = crypto.randomUUID();
    data.properties.push({ id: propertyId, name: "Synthetic residence", kind: "apartment", usage: "residence",
      ownershipShare: 1, purchasePrice: 200_000, active: true, notes: "" });
    await repository.save(filePath, data);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    workbook.getWorksheet("_Meta")!.getCell("B2").value = 17;
    workbook.removeWorksheet(workbook.getWorksheet("Property Heating Readings")!.id);
    const sheet = workbook.addWorksheet("Property Heating Readings");
    sheet.addRow(["id", "propertyId", "year", "totalCost", "voluntaryCost", "involuntaryCost"]);
    sheet.addRow([id, propertyId, 2025, 720, 480, 240]);
    await workbook.xlsx.writeFile(filePath);

    const migrated = await repository.loadWithUuidRepair(filePath);
    const annualReading = { id, propertyId, periodStart: "2025-01-01", periodEnd: "2025-12-31",
      totalCost: 720, voluntaryCost: 480, involuntaryCost: 240 };
    expect(migrated.migratedSchema).toBe(true);
    expect(migrated.data.propertyHeatingReadings).toEqual([annualReading]);
    const reopened = await repository.loadWithUuidRepair(filePath);
    expect(reopened.migratedSchema).toBe(false);
    expect(reopened.data.propertyHeatingReadings).toEqual([annualReading]);
  });

  it("migrates v14 without inventing acquisition metadata and round-trips v15 informational fields", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-v15-")); directories.push(directory);
    const filePath = path.join(directory, "synthetic.xlsx");
    const repository = new ExcelWorkbookRepository();
    const data = createEmptyFinanceData(2026);
    const vehicleId = crypto.randomUUID();
    data.vehicles.push({ id: vehicleId, name: "Synthetic financed vehicle", manufacturer: "", model: "", fuelType: "petrol", purchasePrice: 30000, active: true, notes: "" });
    await repository.save(filePath, data);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    workbook.getWorksheet("_Meta")!.getCell("B2").value = 14;
    const vehicles = workbook.getWorksheet("Vehicles")!;
    const legacyColumns = WORKBOOK_TABLES_V14.find(item => item.key === "vehicles")!.columns.length;
    vehicles.spliceColumns(legacyColumns + 1, vehicles.columnCount - legacyColumns);
    await workbook.xlsx.writeFile(filePath);
    const migrated = await repository.loadWithUuidRepair(filePath);
    expect(migrated.migratedSchema).toBe(true);
    expect(migrated.data.meta.schemaVersion).toBe(18);
    expect(migrated.data.vehicles).toEqual(data.vehicles);
    const backupNames = (await readdir(workbookBackupDirectory(filePath))).filter(name => name.endsWith(".xlsx"));
    expect(backupNames.length).toBeGreaterThan(0);
    expect((await repository.loadWithUuidRepair(filePath)).migratedSchema).toBe(false);
    migrated.data.vehicles[0] = { ...migrated.data.vehicles[0], purchasePaymentMode: "financed", purchaseDownPayment: 2000, purchaseCostRecorded: 1000 };
    await repository.save(filePath, migrated.data, migrated.revision);
    const reopened = await repository.load(filePath);
    expect(reopened.vehicles).toEqual(migrated.data.vehicles);
    expect(reopened.transactions).toEqual(data.transactions);
    expect(reopened.accounts).toEqual(data.accounts);
  });

  it("loads LibreOffice boolean constants even when ExcelJS drops cached false", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-libreoffice-")); directories.push(directory);
    const filePath = path.join(directory, "synthetic.xlsx");
    const repository = new ExcelWorkbookRepository();
    const data = createEmptyFinanceData(2026);
    data.categories[0].active = false;
    await repository.save(filePath, data);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    const sheet = workbook.getWorksheet("Categories")!;
    sheet.getCell("E2").value = { formula: "FALSE()", result: false };
    sheet.getCell("E3").value = { formula: "TRUE()", result: true };
    await workbook.xlsx.writeFile(filePath);
    const before = await readFile(filePath);
    const loaded = await repository.load(filePath);
    expect(loaded.categories[0].active).toBe(false);
    expect(loaded.categories[1].active).toBe(true);
    expect(await readFile(filePath)).toEqual(before);
  });

  it("does not evaluate arbitrary formulas missing cached results", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-formula-")); directories.push(directory);
    const filePath = path.join(directory, "synthetic.xlsx");
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, createEmptyFinanceData(2026));
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    workbook.getWorksheet("Categories")!.getCell("E2").value = { formula: "1=0" };
    await workbook.xlsx.writeFile(filePath);
    const before = await readFile(filePath);
    await expect(repository.load(filePath)).rejects.toThrow();
    expect(await readFile(filePath)).toEqual(before);
  });

  it("round-trips residence water readings without creating financial movements", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-water-readings-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-water-readings.xlsx");
    let data = createEmptyFinanceData(2026);
    const propertyId = crypto.randomUUID();
    data.properties.push({
      id: propertyId, name: "Synthetic residence", kind: "apartment", usage: "residence",
      ownershipShare: 1, purchasePrice: 200_000, active: true, notes: "",
    });
    data = applyFinanceCommand(data, {
      type: "addPropertyWaterReading",
      value: {
        id: crypto.randomUUID(), propertyId, periodStart: "2026-01-01", periodEnd: "2026-03-31",
        readingDate: "2026-04-05", measurementMode: "period_consumption",
        coldCubicMeters: 18.25, hotCubicMeters: 7.5, totalCost: 48, coldCost: 28, hotCost: 20,
        coldStartsNewCycle: false, hotStartsNewCycle: false, notes: "Synthetic condominium statement",
      },
    });
    const repository = new ExcelWorkbookRepository();

    await repository.save(filePath, data);
    const loaded = await repository.load(filePath);

    expect(loaded.meta.schemaVersion).toBe(18);
    expect(loaded.propertyWaterReadings).toEqual(data.propertyWaterReadings);
    expect(loaded.transactions).toEqual([]);
    expect(loaded.propertyEntries).toEqual([]);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    expect(workbook.getWorksheet("Property Water Readings")?.getRow(2).getCell(6).value).toBe("period_consumption");
  });

  it("migrates a version 13 workbook to an empty water-reading table and reopens idempotently", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-v13-water-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-v13.xlsx");
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, createEmptyFinanceData(2026));
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    workbook.getWorksheet("_Meta")!.getCell("B2").value = 13;
    const waterSheet = workbook.getWorksheet("Property Water Readings")!;
    workbook.removeWorksheet(waterSheet.id);
    const history = workbook.getWorksheet("Property History")!;
    const legacyColumns = WORKBOOK_TABLES_V13.find((item) => item.key === "propertyAnnualSummaries")!.columns.length;
    history.spliceColumns(legacyColumns + 1, history.columnCount - legacyColumns);
    await workbook.xlsx.writeFile(filePath);

    const migrated = await repository.loadWithUuidRepair(filePath);

    expect(migrated.migratedSchema).toBe(true);
    expect(migrated.data.meta.schemaVersion).toBe(18);
    expect(migrated.data.propertyWaterReadings).toEqual([]);
    const reopened = await repository.loadWithUuidRepair(filePath);
    expect(reopened.migratedSchema).toBe(false);
    expect(reopened.data).toEqual(migrated.data);
  });

  it("round-trips an initial purchase of 75 units followed by another 25 without a snapshot", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-unit-purchases-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-unit-purchases.xlsx");
    const data = createEmptyFinanceData(2026);
    const investmentId = crypto.randomUUID();
    const categoryId = data.categories.find((item) => item.nameIt === "Investimenti")!.id;
    const paymentMethodId = data.paymentMethods[0].id;
    data.investments.push({ id: investmentId, name: "Synthetic fund", kind: "etf", provider: "",
      currency: "EUR", active: true, openedAt: "2026-01-01", notes: "" });
    data.investmentEntries.push(
      { id: crypto.randomUUID(), investmentId, date: "2026-01-01", kind: "contribution",
        amount: 1_500, quantity: 75, description: "Initial purchase", categoryId, paymentMethodId, notes: "" },
      { id: crypto.randomUUID(), investmentId, date: "2026-09-28", kind: "contribution",
        amount: 500, quantity: 25, description: "Later purchase", categoryId, paymentMethodId, notes: "" },
    );
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);
    const loaded = await repository.load(filePath);
    expect(investmentUnitBalance(loaded, investmentId)).toBe(100);
    expect(loaded.investmentEntries.map((entry) => entry.quantity)).toEqual([75, 25]);
  });

  it("round-trips dated investment units without changing money or creating transactions", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-units-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-units.xlsx");
    const data = createEmptyFinanceData(2026);
    const investmentId = crypto.randomUUID();
    data.investments.push({ id: investmentId, name: "Synthetic units fund", kind: "fund", provider: "",
      currency: "EUR", active: true, openedAt: "2026-01-01", notes: "" });
    data.investmentEntries.push(
      { id: crypto.randomUUID(), investmentId, date: "2026-01-01", kind: "valuation",
        amount: 1_000, description: "Synthetic value", notes: "" },
      { id: crypto.randomUUID(), investmentId, date: "2026-01-01", kind: "unit_snapshot",
        amount: 0, quantity: 12.3456789, description: "Synthetic units", notes: "" },
    );
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);
    const loaded = await repository.load(filePath);
    expect(loaded.meta.schemaVersion).toBe(18);
    expect(investmentUnitBalance(loaded, investmentId)).toBe(12.3456789);
    expect(portfolioValues(loaded).investments).toBe(1_000);
    expect(loaded.transactions).toEqual([]);
    expect(loaded.investmentEntries).toHaveLength(2);
  });

  it("migrates a v12 workbook without inventing unit quantities and reopens idempotently", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-v12-units-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-v12.xlsx");
    const data = createEmptyFinanceData(2026);
    const investmentId = crypto.randomUUID();
    data.investments.push({ id: investmentId, name: "Synthetic legacy fund", kind: "fund", provider: "",
      currency: "EUR", active: true, openedAt: "2025-01-01", notes: "" });
    data.investmentEntries.push({ id: crypto.randomUUID(), investmentId, date: "2026-07-01", kind: "valuation",
      amount: 900, description: "Synthetic valuation", notes: "" });
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    workbook.getWorksheet("_Meta")!.getCell("B2").value = 12;
    workbook.getWorksheet("Investment Entries")!.spliceColumns(6, 1);
    await workbook.xlsx.writeFile(filePath);

    const migrated = await repository.loadWithUuidRepair(filePath);
    expect(migrated.migratedSchema).toBe(true);
    expect(migrated.data.meta.schemaVersion).toBe(18);
    expect(migrated.data.investmentEntries[0]).not.toHaveProperty("quantity");
    expect(portfolioValues(migrated.data).investments).toBe(900);
    expect((await readdir(workbookBackupDirectory(filePath))).length).toBeGreaterThan(0);
    const reopened = await repository.loadWithUuidRepair(filePath);
    expect(reopened.migratedSchema).toBe(false);
    expect(reopened.data.investmentEntries).toEqual(migrated.data.investmentEntries);
  });

  it("round-trips an in-place correction to a legacy historical investment movement", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-historical-investment-edit-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-historical-investment.xlsx");
    let data = createEmptyFinanceData(2026);
    const accountId = crypto.randomUUID();
    const investmentId = crypto.randomUUID();
    const entryId = crypto.randomUUID();
    const transactionId = crypto.randomUUID();
    const categoryId = data.categories.find((item) => item.nameIt === "Investimenti")!.id;
    const paymentMethodId = data.paymentMethods[0].id;
    const timestamp = new Date().toISOString();
    data.accounts.push({
      id: accountId, name: "Synthetic current-year account", kind: "bank", currency: "EUR",
      openingBalance: 2_000, active: true, openedAt: "2026-01-01", notes: "",
    });
    data.investments.push({
      id: investmentId, name: "Synthetic legacy investment", kind: "fund", provider: "",
      currency: "EUR", active: true, openedAt: "2025-01-01", notes: "",
    });
    data.investmentEntries.push({
      id: entryId, investmentId, date: "2025-05-20", kind: "contribution", amount: 800,
      description: "Synthetic historical contribution", categoryId, paymentMethodId, accountId, transactionId, notes: "",
    });
    data.transactions.push({
      id: transactionId, date: "2025-05-20", description: "Synthetic historical contribution",
      categoryId, paymentMethodId, accountId, kind: "transfer", cashFlowDirection: "outflow", amount: 800,
      currency: "EUR", investmentId, investmentEntryId: entryId, shared: false, planned: false,
      sharedPaidBy: "owner", sharedSettled: false, notes: "", createdAt: timestamp, updatedAt: timestamp,
    });
    data.investmentAnnualSummaries.push({
      investmentId, year: 2025, closingValue: 820, contributions: 800, withdrawals: 0,
      closingValueObservedAt: "2025-12-31", returnRate: 0.025,
      returnMethod: "original_dietz_estimate", returnCoverage: "estimated", returnPartialPeriod: false,
    });
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);
    data = await repository.load(filePath);
    expect(data.investmentAnnualSummaries[0]).toMatchObject({
      closingValueObservedAt: "2025-12-31", returnRate: 0.025,
      returnMethod: "original_dietz_estimate", returnCoverage: "estimated", returnPartialPeriod: false,
    });

    data = applyFinanceCommand(data, { type: "updateInvestmentEntry", value: {
      ...data.investmentEntries[0], amount: 775, description: "Corrected synthetic contribution",
    } });
    await repository.save(filePath, data);
    const loaded = await repository.load(filePath);

    expect(loaded.investmentEntries).toHaveLength(1);
    expect(loaded.transactions).toHaveLength(1);
    expect(loaded.investmentEntries[0]).toMatchObject({ id: entryId, transactionId, amount: 775, date: "2025-05-20" });
    expect(loaded.transactions[0]).toMatchObject({ id: transactionId, investmentEntryId: entryId, amount: 775, date: "2025-05-20" });
    expect(loaded.investmentAnnualSummaries[0]).toMatchObject({ investmentId, year: 2025, contributions: 775, withdrawals: 0 });
    expect(loaded.investmentAnnualSummaries[0].closingValueObservedAt).toBe("2025-12-31");
    expect(loaded.investmentAnnualSummaries[0].returnRate).toBeUndefined();
    expect(loaded.investmentAnnualSummaries[0].returnMethod).toBeUndefined();
    expect(await readdir(workbookBackupDirectory(filePath))).toHaveLength(1);
  });

  it("round-trips a manual investment correction without creating transaction links", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-investment-correction-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-investment-correction.xlsx");
    let data = createEmptyFinanceData(2026);
    const investmentId = crypto.randomUUID();
    data.investments.push({
      id: investmentId, name: "Synthetic inherited fund", kind: "fund", provider: "", currency: "EUR",
      active: true, openedAt: "2025-01-01", notes: "",
    });
    data = applyFinanceCommand(data, { type: "addInvestmentCorrectionWithIsin", value: {
      correction: {
        id: crypto.randomUUID(), investmentId, date: "2025-12-31", kind: "contribution_correction", amount: 42,
        description: "Synthetic imported difference", notes: "No cash movement",
      },
      isin: "ZZTESTABCDE7",
    } });

    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);
    const loaded = await repository.load(filePath);

    expect(loaded.meta.schemaVersion).toBe(18);
    expect(loaded.investmentEntries).toMatchObject([{
      investmentId, kind: "contribution_correction", amount: 42,
    }]);
    expect(loaded.investmentEntries[0]).not.toHaveProperty("categoryId");
    expect(loaded.investmentEntries[0]).not.toHaveProperty("paymentMethodId");
    expect(loaded.investmentEntries[0]).not.toHaveProperty("accountId");
    expect(loaded.investmentEntries[0]).not.toHaveProperty("transactionId");
    expect(loaded.investments[0]?.isin).toBe("ZZTESTABCDE7");
    expect(loaded.transactions).toEqual([]);
  });

  it("round-trips an atomic vehicle installment and its bidirectional planned records", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-vehicle-installment-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-vehicle-installment.xlsx");
    let data = createEmptyFinanceData(2026);
    const accountId = crypto.randomUUID();
    const vehicleId = crypto.randomUUID();
    const recurringId = crypto.randomUUID();
    data.accounts.push({
      id: accountId, name: "Synthetic account", kind: "bank", currency: "EUR",
      openingBalance: 8_000, active: true, openedAt: "2026-01-01", notes: "",
    });
    data = applyFinanceCommand(data, {
      type: "addVehicleWithInstallment",
      value: {
        vehicle: { id: vehicleId, name: "Synthetic vehicle", manufacturer: "Example", model: "Roundtrip", fuelType: "electric", active: true, notes: "" },
        installment: {
          id: recurringId, name: "Synthetic vehicle", kind: "installment", direction: "expense",
          amount: 410, frequency: "monthly", categoryId: data.categories[4].id,
          paymentMethodId: data.paymentMethods[0].id, accountId, vehicleId,
          nextDueDate: "2026-10-10", remainingInstallments: 3, active: true, notes: "",
        },
      },
    });
    data = applyFinanceCommand(data, {
      type: "addRecurringRateChange",
      value: { id: crypto.randomUUID(), recurringId, amount: 430, effectiveFrom: "2026-11-01" },
    });
    const repository = new ExcelWorkbookRepository();

    await repository.save(filePath, data);
    const loaded = await repository.load(filePath);

    expect(loaded).toEqual(data);
    expect(loaded.recurringItems).toHaveLength(1);
    expect(loaded.recurringRateChanges).toHaveLength(1);
    expect(loaded.transactions).toHaveLength(3);
    expect(loaded.vehicleEntries).toHaveLength(3);
    loaded.transactions.forEach((transaction) => {
      expect(transaction).toMatchObject({ recurringId, vehicleId, planned: true });
      expect(loaded.vehicleEntries.find((item) => item.id === transaction.vehicleEntryId)).toMatchObject({
        transactionId: transaction.id,
        kind: "installment",
      });
    });
  });

  it("round-trips calculated vehicle fields, supported fuel codes, legacy text and an empty fuel type", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-vehicle-entry-assistance-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-vehicle-entry-assistance.xlsx");
    const data = createEmptyFinanceData(2026);
    const vehicleId = crypto.randomUUID();
    data.vehicles.push({
      id: vehicleId, name: "Synthetic vehicle", manufacturer: "Example", model: "Fuel", fuelType: "petrol", active: true, notes: "",
    });
    data.vehicleEntries.push(
      {
        id: crypto.randomUUID(), vehicleId, date: "2026-05-10", kind: "fuel", description: "Synthetic hydrogen fuel",
        amount: 60, odometerKm: 10_750, distanceKm: 750, fuelLiters: 30, fuelUnitPrice: 2, fuelType: "hydrogen", notes: "",
      },
      {
        id: crypto.randomUUID(), vehicleId, date: "2026-06-10", kind: "fuel", description: "Synthetic legacy fuel",
        amount: 45, fuelLiters: 25, fuelType: "legacy synthetic value", notes: "",
      },
      {
        id: crypto.randomUUID(), vehicleId, date: "2026-07-10", kind: "fuel", description: "Synthetic fuel without type",
        amount: 30, fuelLiters: 15, notes: "",
      },
    );
    const repository = new ExcelWorkbookRepository();

    await repository.save(filePath, data);
    const loaded = await repository.load(filePath);

    expect(loaded.vehicleEntries).toEqual(data.vehicleEntries);
    expect(loaded.vehicleEntries.map((entry) => entry.fuelType)).toEqual(["hydrogen", "legacy synthetic value", undefined]);
  });

  it("round-trips typed finance data and writes human-readable sheets", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-2026.xlsx");
    const data = createEmptyFinanceData(2026);
    const bankId = crypto.randomUUID();
    const cashId = crypto.randomUUID();
    data.accounts.push(
      { id: bankId, name: "Synthetic bank", kind: "bank", currency: "EUR", openingBalance: 1_000, active: true, openedAt: "2026-01-01", notes: "" },
      { id: cashId, name: "Synthetic cash", kind: "cash", defaultFundingAccountId: bankId, currency: "EUR", openingBalance: 25, active: true, openedAt: "2026-01-01", notes: "" },
    );
    const timestamp = new Date().toISOString();
    data.transactions.push({
      id: crypto.randomUUID(), date: "2026-05-10", description: "Test entry",
      categoryId: data.categories[0].id, paymentMethodId: data.paymentMethods[0].id, accountId: bankId, destinationAccountId: cashId,
      kind: "transfer", cashFlowDirection: "neutral", amount: 123.45, currency: "EUR", notes: "", createdAt: timestamp, updatedAt: timestamp,
    });
    const recurringId = crypto.randomUUID();
    data.recurringItems.push({
      id: recurringId, name: "Synthetic service", kind: "service", direction: "expense", amount: 50,
      frequency: "monthly", categoryId: data.categories[3].id, paymentMethodId: data.paymentMethods[0].id,
      accountId: bankId, nextDueDate: "2026-09-01", active: true, notes: "",
    });
    data.recurringRateChanges.push({
      id: crypto.randomUUID(), recurringId, amount: 60, effectiveFrom: "2026-10-01",
    });
    const propertyId = crypto.randomUUID();
    data.properties.push({ id: propertyId, name: "Synthetic home", kind: "apartment", usage: "residence", areaSqm: 80, ownershipShare: 1, purchasePrice: 0, active: true, notes: "" });
    data.propertyEntries.push({
      id: crypto.randomUUID(), propertyId, date: "2026-06-01", kind: "valuation", category: "Valutazione",
      description: "Value per square metre", amount: 240_000, valuePerSqm: 3_000, notes: "",
    });
    data.propertyEntries.push({
      id: crypto.randomUUID(), propertyId, date: "2026-06-16", kind: "expense", category: "IMU",
      categoryId: data.categories[3].id, description: "Synthetic property tax", amount: 350,
      taxTypeId: data.taxTypes.find((item) => item.name === "IMU")!.id, taxInstallmentNumber: 2,
      paymentMethodId: data.paymentMethods[0].id, accountId: bankId, notes: "",
    });
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);
    const loaded = await repository.load(filePath);
    expect(loaded).toEqual(data);
    const bytes = await readFile(filePath);
    expect(bytes.byteLength).toBeGreaterThan(10_000);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    expect(workbook.getWorksheet("Tax Types")?.getRow(1).values).toContain("installments");
    expect(workbook.getWorksheet("Property Entries")?.getRow(1).values).toContain("taxTypeId");
    expect(workbook.getWorksheet("Property History")?.getRow(1).values).toContain("phoneInternetCost");
    expect(workbook.getWorksheet("Accounts")?.getRow(1).values).toContain("defaultFundingAccountId");
    expect(workbook.getWorksheet("Transactions")?.getRow(1).values).toContain("destinationAccountId");
    expect(workbook.getWorksheet("Transactions")?.getRow(1).values).toContain("dueDate");
    expect(workbook.getWorksheet("Property Entries")?.getRow(1).values).toContain("accountId");
    expect(workbook.getWorksheet("Property Entries")?.getRow(1).values).toContain("dueDate");
    expect(workbook.getWorksheet("Recurring Rate Changes")?.getRow(2).getCell(3).value).toBe(60);
  });

  it("migrates version 8 to an empty rate history without changing existing amounts", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-v8-rates-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-v8.xlsx");
    const data = createEmptyFinanceData(2026);
    const accountId = crypto.randomUUID();
    const recurringId = crypto.randomUUID();
    const transactionId = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    data.accounts.push({ id: accountId, name: "Synthetic bank", kind: "bank", currency: "EUR", openingBalance: 0, active: true, openedAt: "2026-01-01", notes: "" });
    data.recurringItems.push({
      id: recurringId, name: "Synthetic legacy service", kind: "service", direction: "expense", amount: 75,
      frequency: "monthly", categoryId: data.categories[3].id, paymentMethodId: data.paymentMethods[0].id,
      accountId, nextDueDate: "2026-08-15", active: true, notes: "",
    });
    data.transactions.push({
      id: transactionId, date: "2026-08-15", dueDate: "2026-08-15", description: "Synthetic legacy service",
      categoryId: data.categories[3].id, paymentMethodId: data.paymentMethods[0].id, accountId,
      kind: "expense", amount: 75, currency: "EUR", recurringId, planned: true, notes: "", createdAt: timestamp, updatedAt: timestamp,
    });
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    workbook.getWorksheet("_Meta")!.getCell("B2").value = 8;
    workbook.removeWorksheet(workbook.getWorksheet("Recurring Rate Changes")!.id);
    await workbook.xlsx.writeFile(filePath);

    const migrated = await repository.loadWithUuidRepair(filePath);

    expect(migrated.migratedSchema).toBe(true);
    expect(migrated.data.meta.schemaVersion).toBe(18);
    expect(migrated.data.recurringRateChanges).toEqual([]);
    expect(migrated.data.recurringItems[0]).toMatchObject({ id: recurringId, amount: 75 });
    expect(migrated.data.transactions.find((item) => item.id === transactionId)).toMatchObject({ amount: 75, planned: true });
    expect((await readdir(workbookBackupDirectory(filePath))).length).toBeGreaterThan(0);
  });

  it("migrates version 7 planned rent dates without assigning an ambiguous confirmed receipt", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-v7-rent-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-v7.xlsx");
    const data = createEmptyFinanceData(2026);
    const propertyId = crypto.randomUUID();
    const recurringId = crypto.randomUUID();
    const confirmedTransactionId = crypto.randomUUID();
    const confirmedEntryId = crypto.randomUUID();
    const plannedTransactionId = crypto.randomUUID();
    const plannedEntryId = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    const categoryId = data.categories.find((item) => item.nameIt === "Affitti")!.id;
    const paymentMethodId = data.paymentMethods[0].id;
    data.properties.push({ id: propertyId, name: "Synthetic rental", kind: "apartment", usage: "rental", ownershipShare: 1, purchasePrice: 0, active: true, notes: "" });
    data.recurringItems.push({ id: recurringId, name: "Synthetic rent", kind: "rent", direction: "income", amount: 800, frequency: "monthly", categoryId, paymentMethodId, propertyId, nextDueDate: "2026-08-15", active: true, notes: "" });
    data.transactions.push(
      { id: confirmedTransactionId, date: "2026-07-04", description: "Synthetic rent", categoryId, paymentMethodId, kind: "income", amount: 800, currency: "EUR", recurringId, propertyId, propertyEntryId: confirmedEntryId, planned: false, notes: "", createdAt: timestamp, updatedAt: timestamp },
      { id: plannedTransactionId, date: "2026-08-15", description: "Synthetic rent", categoryId, paymentMethodId, kind: "income", amount: 800, currency: "EUR", recurringId, propertyId, propertyEntryId: plannedEntryId, planned: true, notes: "", createdAt: timestamp, updatedAt: timestamp },
    );
    data.propertyEntries.push(
      { id: confirmedEntryId, propertyId, date: "2026-07-04", kind: "income", category: "Affitti", categoryId, description: "Synthetic rent", amount: 800, paymentMethodId, transactionId: confirmedTransactionId, notes: "" },
      { id: plannedEntryId, propertyId, date: "2026-08-15", kind: "income", category: "Affitti", categoryId, description: "Synthetic rent", amount: 800, paymentMethodId, transactionId: plannedTransactionId, notes: "" },
    );
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    workbook.getWorksheet("_Meta")!.getCell("B2").value = 7;
    for (const key of ["transactions", "propertyEntries"] as const) {
      const definition = WORKBOOK_TABLES_V7.find((item) => item.key === key)!;
      const current = workbook.getWorksheet(definition.sheet)!;
      workbook.removeWorksheet(current.id);
      const legacy = workbook.addWorksheet(definition.sheet);
      legacy.addRow(definition.columns);
      legacy.addRows(data[key].map((item) => definition.columns.map((column) => (item as unknown as Record<string, unknown>)[column] ?? null)));
    }
    await workbook.xlsx.writeFile(filePath);

    const migrated = await repository.load(filePath);

    expect(migrated.meta.schemaVersion).toBe(18);
    expect(migrated.transactions.find((item) => item.id === plannedTransactionId)?.dueDate).toBe("2026-08-15");
    expect(migrated.propertyEntries.find((item) => item.id === plannedEntryId)?.dueDate).toBe("2026-08-15");
    expect(migrated.transactions.find((item) => item.id === confirmedTransactionId)?.dueDate).toBeUndefined();
    expect(migrated.propertyEntries.find((item) => item.id === confirmedEntryId)?.dueDate).toBeUndefined();
  });

  it("repairs manually duplicated UUIDs in place and keeps a recoverable backup", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-uuid-repair-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-2026.xlsx");
    const data = createEmptyFinanceData(2026);
    const investmentId = crypto.randomUUID();
    data.investments.push({
      id: investmentId,
      name: "Synthetic fund",
      kind: "fund",
      provider: "",
      currency: "EUR",
      active: true,
      openedAt: "2026-01-01",
      notes: "",
    });
    data.investmentEntries.push(
      {
        id: crypto.randomUUID(),
        investmentId,
        date: "2026-01-31",
        kind: "valuation",
        amount: 35_000,
        description: "January valuation",
        notes: "",
      },
      {
        id: crypto.randomUUID(),
        investmentId,
        date: "2026-02-28",
        kind: "valuation",
        amount: 36_000,
        description: "February valuation",
        notes: "",
      },
    );
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);

    const manuallyEdited = new ExcelJS.Workbook();
    await manuallyEdited.xlsx.readFile(filePath);
    const entries = manuallyEdited.getWorksheet("Investment Entries")!;
    entries.getCell("A3").value = entries.getCell("A2").value;
    const sheetCount = manuallyEdited.worksheets.length;
    const preservedStyle = JSON.stringify(entries.getCell("A3").style);
    await manuallyEdited.xlsx.writeFile(filePath);

    const loaded = await repository.loadWithUuidRepair(filePath);

    expect(loaded.repairedIds).toBe(1);
    expect(loaded.repairedLinks).toBe(0);
    expect(loaded.data.investmentEntries).toHaveLength(2);
    expect(new Set(loaded.data.investmentEntries.map((entry) => entry.id)).size).toBe(2);
    expect(loaded.data.investmentEntries.map(withoutId)).toEqual(data.investmentEntries.map(withoutId));
    expect(await readdir(workbookBackupDirectory(filePath))).toHaveLength(1);

    const repairedWorkbook = new ExcelJS.Workbook();
    await repairedWorkbook.xlsx.readFile(filePath);
    expect(repairedWorkbook.worksheets).toHaveLength(sheetCount);
    expect(repairedWorkbook.getWorksheet("Investment Entries")?.getColumn(1).values.slice(2)).toEqual(
      loaded.data.investmentEntries.map((entry) => entry.id),
    );
    expect(JSON.stringify(repairedWorkbook.getWorksheet("Investment Entries")?.getCell("A3").style)).toBe(preservedStyle);

    await expect(repository.loadWithUuidRepair(filePath)).resolves.toMatchObject({ repairedIds: 0 });
    expect(await readdir(workbookBackupDirectory(filePath))).toHaveLength(1);
  });

  it("reconciles orphan investment movements once and preserves a recoverable backup", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-investment-repair-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-2026.xlsx");
    const data = createEmptyFinanceData(2026);
    const investmentId = crypto.randomUUID();
    const entryId = crypto.randomUUID();
    data.investments.push({
      id: investmentId,
      name: "Synthetic fund",
      kind: "fund",
      provider: "",
      currency: "EUR",
      active: true,
      openedAt: "2026-01-01",
      notes: "",
    });
    data.investmentEntries.push({
      id: entryId,
      investmentId,
      date: "2026-05-10",
      kind: "withdrawal",
      amount: 150,
      description: "Synthetic orphan liquidation",
      categoryId: data.categories.find((item) => item.nameIt === "Investimenti")!.id,
      paymentMethodId: data.paymentMethods[0].id,
      notes: "",
    });
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);

    const loaded = await repository.loadWithUuidRepair(filePath);

    expect(loaded.repairedInvestmentLinks).toBe(1);
    expect(loaded.ambiguousInvestmentLinks).toBe(0);
    expect(loaded.data.transactions).toHaveLength(1);
    expect(loaded.data.transactions[0]).toMatchObject({
      investmentId,
      investmentEntryId: entryId,
      kind: "transfer",
      cashFlowDirection: "inflow",
      amount: 150,
    });
    expect(loaded.data.investmentEntries[0]?.transactionId).toBe(loaded.data.transactions[0]?.id);
    expect(await readdir(workbookBackupDirectory(filePath))).toHaveLength(1);

    const secondLoad = await repository.loadWithUuidRepair(filePath);
    expect(secondLoad.repairedInvestmentLinks).toBe(0);
    expect(secondLoad.data).toEqual(loaded.data);
    expect(await readdir(workbookBackupDirectory(filePath))).toHaveLength(1);
  });

  it("repairs unambiguous transaction accounts and closes finished installment plans once", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-operational-repair-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-2026.xlsx");
    const data = createEmptyFinanceData(2026);
    const accountId = crypto.randomUUID();
    const recurringId = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    data.accounts.push({
      id: accountId, name: "Synthetic account", kind: "bank", currency: "EUR",
      openingBalance: 1_000, active: true, openedAt: "2026-01-01", notes: "",
    });
    data.transactions.push({
      id: crypto.randomUUID(), date: "2026-05-10", description: "Synthetic account-less expense",
      categoryId: data.categories.find((item) => item.kind === "expense")!.id,
      paymentMethodId: data.paymentMethods[0].id, kind: "expense", amount: 25,
      currency: "EUR", notes: "", createdAt: timestamp, updatedAt: timestamp,
    });
    data.recurringItems.push({
      id: recurringId, name: "Synthetic finished plan", kind: "installment", direction: "expense",
      amount: 25, frequency: "monthly", categoryId: data.categories.find((item) => item.kind === "expense")!.id,
      paymentMethodId: data.paymentMethods[0].id, nextDueDate: "2026-06-10",
      remainingInstallments: 0, active: true, notes: "",
    });
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);

    const loaded = await repository.loadWithUuidRepair(filePath);

    expect(loaded.repairedTransactionAccounts).toBe(1);
    expect(loaded.unresolvedTransactionAccounts).toBe(0);
    expect(loaded.closedInstallmentPlans).toBe(1);
    expect(loaded.data.transactions[0]?.accountId).toBe(accountId);
    expect(loaded.data.recurringItems[0]).toMatchObject({ active: false });
    expect(await readdir(workbookBackupDirectory(filePath))).toHaveLength(1);

    const secondLoad = await repository.loadWithUuidRepair(filePath);
    expect(secondLoad).toMatchObject({
      repairedTransactionAccounts: 0,
      unresolvedTransactionAccounts: 0,
      closedInstallmentPlans: 0,
    });
    expect(secondLoad.data).toEqual(loaded.data);
    expect(await readdir(workbookBackupDirectory(filePath))).toHaveLength(1);
  });

  it("reports ambiguous legacy matches without changing the workbook", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-investment-ambiguous-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-2026.xlsx");
    const data = createEmptyFinanceData(2026);
    const investmentId = crypto.randomUUID();
    const entryId = crypto.randomUUID();
    const categoryId = data.categories.find((item) => item.nameIt === "Investimenti")!.id;
    const paymentMethodId = data.paymentMethods[0].id;
    const timestamp = new Date().toISOString();
    data.investments.push({
      id: investmentId,
      name: "Synthetic fund",
      kind: "fund",
      provider: "",
      currency: "EUR",
      active: true,
      openedAt: "2026-01-01",
      notes: "",
    });
    data.investmentEntries.push({
      id: entryId,
      investmentId,
      date: "2026-05-10",
      kind: "contribution",
      amount: 150,
      description: "Ambiguous contribution",
      categoryId,
      paymentMethodId,
      notes: "",
    });
    data.transactions.push(...[crypto.randomUUID(), crypto.randomUUID()].map((id) => ({
      id,
      date: "2026-05-10",
      description: "Ambiguous contribution",
      categoryId,
      paymentMethodId,
      kind: "expense" as const,
      amount: 150,
      currency: "EUR",
      notes: "",
      createdAt: timestamp,
      updatedAt: timestamp,
    })));
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);

    const loaded = await repository.loadWithUuidRepair(filePath);

    expect(loaded.repairedInvestmentLinks).toBe(0);
    expect(loaded.ambiguousInvestmentLinks).toBe(1);
    expect(loaded.data).toEqual(data);
    await expect(readdir(workbookBackupDirectory(filePath))).rejects.toThrow();
  });

  it("rejects unsupported extensions before touching the filesystem", async () => {
    const repository = new ExcelWorkbookRepository();
    await expect(repository.save(path.join(tmpdir(), "bad.csv"), createEmptyFinanceData())).rejects.toThrow("INVALID_WORKBOOK_PATH");
  });

  it("loads a version 3 workbook and migrates hardcoded taxes to the current schema", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-v3-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-legacy.xlsx");
    const data = createEmptyFinanceData(2026);
    const propertyId = crypto.randomUUID();
    data.properties.push({
      id: propertyId, name: "Synthetic legacy home", kind: "apartment", usage: "residence",
      ownershipShare: 1, purchasePrice: 0, active: true, notes: "",
    });
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    workbook.getWorksheet("_Meta")!.getCell("B2").value = 3;
    const taxSheet = workbook.getWorksheet("Tax Types")!;
    workbook.removeWorksheet(taxSheet.id);
    const propertyEntries = workbook.getWorksheet("Property Entries")!;
    workbook.removeWorksheet(propertyEntries.id);
    const legacyDefinition = WORKBOOK_TABLES_V3.find((item) => item.key === "propertyEntries")!;
    const legacySheet = workbook.addWorksheet("Property Entries");
    legacySheet.addRow(legacyDefinition.columns);
    const legacyEntry: Record<string, unknown> = {
      id: crypto.randomUUID(), propertyId, date: new Date("2026-06-16T12:00:00Z"), kind: "expense",
      category: "IMU", categoryId: data.categories[3].id, description: "Legacy second installment",
      amount: 350, paymentMethodId: data.paymentMethods[0].id, detailKind: "tax_imu",
      taxInstallment: "second", notes: "",
    };
    legacySheet.addRow(legacyDefinition.columns.map((column) => legacyEntry[column] ?? null));
    await workbook.xlsx.writeFile(filePath);

    const migrated = await repository.load(filePath);
    const imu = migrated.taxTypes.find((item) => item.name === "IMU")!;
    expect(migrated.meta.schemaVersion).toBe(18);
    expect(migrated.propertyEntries[0]).toMatchObject({ taxTypeId: imu.id, taxInstallmentNumber: 2, amount: 350 });
  });

  it("loads a version 4 workbook and migrates property history to the current schema", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-workbook-v4-")); directories.push(directory);
    const filePath = path.join(directory, "ContaMi-v4.xlsx");
    const data = createEmptyFinanceData(2026);
    const propertyId = crypto.randomUUID();
    data.properties.push({ id: propertyId, name: "Synthetic home", kind: "apartment", usage: "residence", ownershipShare: 1, purchasePrice: 0, active: true, notes: "" });
    data.propertyAnnualSummaries.push({
      propertyId,
      year: 2025,
      income: 0,
      expenses: 1_000,
      closingValue: 200_000,
      electricityKwh: 100,
      gasCubicMeters: 50,
      waterCubicMeters: 20,
      electricityCost: 70,
      gasCost: 80,
      waterCost: 30,
      phoneInternetCost: 0,
      condominiumCost: 0,
    });
    const repository = new ExcelWorkbookRepository();
    await repository.save(filePath, data);

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    workbook.getWorksheet("_Meta")!.getCell("B2").value = 4;
    const history = workbook.getWorksheet("Property History")!;
    workbook.removeWorksheet(history.id);
    const legacyDefinition = WORKBOOK_TABLES_V4.find((item) => item.key === "propertyAnnualSummaries")!;
    const legacySheet = workbook.addWorksheet("Property History");
    legacySheet.addRow(legacyDefinition.columns);
    const legacySummary = data.propertyAnnualSummaries[0] as unknown as Record<string, unknown>;
    legacySheet.addRow(legacyDefinition.columns.map((column) => legacySummary[column] ?? null));
    await workbook.xlsx.writeFile(filePath);

    const migrated = await repository.load(filePath);
    expect(migrated.meta.schemaVersion).toBe(18);
    expect(migrated.propertyAnnualSummaries[0]).toMatchObject({ phoneInternetCost: 0, condominiumCost: 0 });
  });
});
