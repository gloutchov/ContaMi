import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import ExcelJS from "exceljs";
import { afterEach, describe, expect, it } from "vitest";
import { applyFinanceCommand, createEmptyFinanceData } from "../../src/domain/finance";
import { createRolloverFinanceData } from "../../src/domain/rollover";
import { investmentMovementEvents, investmentMovementTotals, investmentPositionMovementTotals, investmentUnitBalance, investmentUnitTimeline, investmentValuationTrend, latestInvestmentValue, portfolioValues } from "../../src/domain/investments";
import { investmentValueTimeline } from "../../src/domain/investmentHistory";
import { investmentReturnSeries } from "../../src/domain/assetReturns";
import { reconcileInvestmentTransactions } from "../../src/domain/investmentTransactionSync";
import { financeDataSchema, type FinanceData } from "../../src/domain/models";
import { createInvestmentReport } from "../../src/domain/investmentReport";
import { buildInvestmentReportHtml } from "../../src/infrastructure/pdf/InvestmentReportDocument";
import { ExcelWorkbookRepository } from "../../src/infrastructure/spreadsheet/ExcelWorkbookRepository";

const directories: string[] = [];
afterEach(async () => { await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true }))); });
async function isolatedDirectory() {
  const directory = await mkdtemp(path.join(tmpdir(), "contami-investment-history-"));
  directories.push(directory);
  return directory;
}
function syntheticInvestment(data: FinanceData, name = "Synthetic fund", overrides: Partial<FinanceData["investments"][number]> = {}) {
  const position = { id: crypto.randomUUID(), name, kind: "fund" as const, provider: "", currency: "EUR", active: true, openedAt: "2026-01-01", notes: "", ...overrides };
  data.investments.push(position);
  return position;
}
function normalEntry(data: FinanceData, investmentId: string, date: string, kind: "contribution" | "withdrawal", amount: number, quantity?: number) {
  return { id: crypto.randomUUID(), investmentId, date, kind, amount, quantity, description: `${kind}-${amount}`, categoryId: data.categories[8].id, paymentMethodId: data.paymentMethods[0].id, notes: "" };
}
function valuation(investmentId: string, date: string, amount: number) {
  return { id: crypto.randomUUID(), investmentId, date, kind: "valuation" as const, amount, description: `Value-${amount}`, notes: "" };
}

describe("dated investment history across year boundaries", () => {
  it("reconciles an incomplete annual summary, preserves original dated observations, and never creates missing transaction dates", async () => {
    const directory = await isolatedDirectory();
    const file = path.join(directory, "partial.xlsx");
    const repository = new ExcelWorkbookRepository();
    const data = createEmptyFinanceData(2027);
    const investment = syntheticInvestment(data);
    const archived = normalEntry(data, investment.id, "2026-04-10", "contribution", 200, 20);
    data.investmentHistoricalEntries.push(archived, valuation(investment.id, "2026-06-01", 1_100), valuation(investment.id, "2026-12-20", 1_250));
    data.investmentAnnualSummaries.push({ investmentId: investment.id, year: 2026, contributions: 1_200, withdrawals: 100, closingValue: 1_250, closingValueObservedAt: "2026-12-20" });
    await repository.save(file, data);
    const reopened = await repository.loadWithUuidRepair(file);
    expect(reopened.repairedInvestmentLinks).toBe(0);
    expect(reopened.data.transactions).toEqual([]);
    expect(reopened.data.investmentHistoricalEntries.map((entry) => entry.id)).toEqual(data.investmentHistoricalEntries.map((entry) => entry.id));
    expect(investmentMovementTotals(reopened.data, investment.id)).toEqual({ initialCapital: null, subsequentContributions: null, liquidations: 100, balance: 1_100 });
    expect(investmentMovementEvents(reopened.data, investment.id)).toContainEqual(expect.objectContaining({ date: "2026-04-10", amount: 200 }));
    expect(investmentMovementEvents(reopened.data, investment.id)).toContainEqual(expect.objectContaining({ date: "2026-12-31", amount: 1_000, aggregate: true }));
    expect(investmentValueTimeline(reopened.data, investment.id).map((point) => point.date)).toEqual(["2026-04-10", "2026-06-01", "2026-12-20", "2026-12-31"]);
    expect(investmentValueTimeline(reopened.data, investment.id).at(-1)).toMatchObject({ investedValue: 1_100, closingValue: 1_250, historicalAggregate: true });
    expect(investmentUnitBalance(reopened.data, investment.id)).toBeUndefined();
    expect(investmentReturnSeries(reopened.data, investment, "2027-01-10").monthly.every((point) => point.rate === null)).toBe(true);
    const report = createInvestmentReport(reopened.data, investment.id, "lifetime", "2027-01-10");
    expect(report.currencies[0].movements.some((movement) => movement.amount === 200 && movement.date === "2026-04-10")).toBe(true);
    expect(report.currencies[0].movements.some((movement) => movement.amount === 1_000)).toBe(false);
    expect(buildInvestmentReportHtml(report, "it")).toContain("<span>Capitale iniziale</span><strong>Non disponibile</strong>");
    const later = createRolloverFinanceData(reopened.data);
    expect(later.investmentHistoricalEntries).toEqual(reopened.data.investmentHistoricalEntries);
    expect(latestInvestmentValue(later, investment.id)).toBe(1_250);
    expect(investmentMovementTotals(later, investment.id).balance).toBe(1_100);
  });

  it("carries complete dated history and units across two consecutive XLSX rollovers without reposting cash", async () => {
    const directory = await isolatedDirectory();
    const repository = new ExcelWorkbookRepository();
    let source = createEmptyFinanceData(2026);
    const investment = syntheticInvestment(source);
    const closed = syntheticInvestment(source, "Closed fund", { active: false, closedAt: "2026-05-01" });
    const parent = syntheticInvestment(source, "Pension collector", { kind: "pension" });
    const child = syntheticInvestment(source, "Pension compartment", { kind: "pension", parentInvestmentId: parent.id });
    const accountId = crypto.randomUUID();
    source.accounts.push({ id: accountId, name: "Bank", kind: "bank", currency: "EUR", openingBalance: 5_000, active: true, openedAt: "2026-01-01", notes: "" });
    const entries = [normalEntry(source, investment.id, "2026-01-10", "contribution", 1_000, 100),
      normalEntry(source, investment.id, "2026-04-10", "contribution", 200, 20),
      normalEntry(source, investment.id, "2026-08-10", "withdrawal", 100, 10),
      valuation(investment.id, "2026-08-20", 1_200), valuation(investment.id, "2026-12-20", 1_250),
      normalEntry(source, child.id, "2026-02-01", "contribution", 100), valuation(child.id, "2026-12-10", 120)];
    for (const entry of entries) source = applyFinanceCommand(source, { type: "addInvestmentEntry", value: { ...entry, ...(entry.kind === "contribution" || entry.kind === "withdrawal" ? { accountId } : {}) } });
    source.investmentEntries.push(valuation(closed.id, "2026-05-01", 300));
    const sourceFile = path.join(directory, "2026.xlsx");
    await repository.save(sourceFile, source);
    const original = await readFile(sourceFile);
    const next = createRolloverFinanceData(await repository.load(sourceFile));
    const file2027 = path.join(directory, "2027.xlsx");
    await repository.save(file2027, next);
    const opened = await repository.loadWithUuidRepair(file2027);
    expect(opened.data.transactions).toHaveLength(0);
    expect(opened.repairedInvestmentLinks).toBe(0);
    expect(reconcileInvestmentTransactions(opened.data).repairs).toEqual([]);
    expect(opened.data.accounts[0].openingBalance).toBe(3_800);
    expect(opened.data.investments.map((item) => item.id)).not.toContain(closed.id);
    expect(opened.data.investmentHistoricalEntries.map((entry) => entry.id)).toEqual(entries.map((entry) => entry.id));
    expect(opened.data.investmentEntries).toEqual([]);
    expect(investmentMovementTotals(opened.data, investment.id)).toEqual({ initialCapital: 1_000, subsequentContributions: 200, liquidations: 100, balance: 1_100 });
    expect(investmentPositionMovementTotals(opened.data, parent)).toMatchObject({ initialCapital: 100, subsequentContributions: 0, balance: 100 });
    expect(portfolioValues(opened.data)).toEqual({ investments: 1_250, pensions: 120, combined: 1_370 });
    expect(investmentUnitTimeline(opened.data, investment.id).map((point) => point.date)).toEqual(["2026-01-10", "2026-04-10", "2026-08-10"]);
    expect(investmentUnitBalance(opened.data, investment.id)).toBe(110);
    expect(investmentValueTimeline(opened.data, investment.id).map((point) => point.date)).toEqual(["2026-01-10", "2026-04-10", "2026-08-10", "2026-08-20", "2026-12-20"]);
    expect(investmentValuationTrend(opened.data, investment.id)).toBe("up");
    expect(() => financeDataSchema.parse({ ...opened.data, investmentHistoricalEntries: [...opened.data.investmentHistoricalEntries, opened.data.investmentHistoricalEntries[0]] })).toThrow();
    expect(() => applyFinanceCommand(opened.data, { type: "deleteEntity", entity: "investmentEntry", id: entries[0].id })).toThrow();
    const after2027 = applyFinanceCommand(opened.data, { type: "addInvestmentEntry", value: { ...normalEntry(opened.data, investment.id, "2027-03-01", "contribution", 100, 10), accountId } });
    const later = createRolloverFinanceData(after2027);
    const file2028 = path.join(directory, "2028.xlsx");
    await repository.save(file2028, later);
    const opened2028 = await repository.loadWithUuidRepair(file2028);
    expect(opened2028.data.transactions).toEqual([]);
    expect(opened2028.data.accounts[0].openingBalance).toBe(3_700);
    expect(investmentMovementTotals(opened2028.data, investment.id)).toEqual({ initialCapital: 1_000, subsequentContributions: 300, liquidations: 100, balance: 1_200 });
    expect(investmentUnitBalance(opened2028.data, investment.id)).toBe(120);
    expect(latestInvestmentValue(opened2028.data, investment.id)).toBe(1_350);
    expect(investmentValuationTrend(opened2028.data, investment.id)).toBe("up");
    expect(await readFile(sourceFile)).toEqual(original);
  });

  it("reads v18 without losing heating or inventing history and saves v19 to a separate file", async () => {
    const directory = await isolatedDirectory();
    const repository = new ExcelWorkbookRepository();
    const source = createEmptyFinanceData(2026);
    const propertyId = crypto.randomUUID();
    source.properties.push({ id: propertyId, name: "Synthetic residence", kind: "apartment", usage: "residence", ownershipShare: 1, purchasePrice: 1, active: true, notes: "" });
    source.propertyHeatingReadings.push({ id: crypto.randomUUID(), propertyId, periodStart: "2026-01-01", periodEnd: "2026-12-31", totalCost: 123.45 });
    const file18 = path.join(directory, "version18.xlsx");
    await repository.save(file18, source);
    const legacy = new ExcelJS.Workbook();
    await legacy.xlsx.readFile(file18);
    legacy.getWorksheet("_Meta")!.getCell("B2").value = 18;
    legacy.removeWorksheet(legacy.getWorksheet("Investment Detail History")!.id);
    await legacy.xlsx.writeFile(file18);
    const original = await readFile(file18);
    const opened = await repository.loadWithUuidRepair(file18, { persistRepairs: false });
    expect(opened.migratedSchema).toBe(true);
    expect(opened.data.meta.schemaVersion).toBe(19);
    expect(opened.data.propertyHeatingReadings).toEqual(source.propertyHeatingReadings);
    expect(opened.data.investmentHistoricalEntries).toEqual([]);
    const file19 = path.join(directory, "version19.xlsx");
    await repository.save(file19, createRolloverFinanceData(opened.data));
    expect((await repository.load(file19)).propertyHeatingReadings).toEqual(source.propertyHeatingReadings);
    expect(await readFile(file18)).toEqual(original);
  });
});
