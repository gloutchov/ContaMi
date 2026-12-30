import { describe, expect, it } from "vitest";
import { accountBalance } from "../../src/domain/accounts";
import { applyFinanceCommand, computeDashboard, createAnnualSummary, createEmptyFinanceData } from "../../src/domain/finance";
import { financeDataSchema, type FinanceData, type Transaction } from "../../src/domain/models";
import { createRolloverFinanceData } from "../../src/domain/rollover";
import { transactionPostingMonths } from "../../src/domain/yearBoundary";

const stamp = "2026-12-29T10:00:00.000Z";
function account(data: FinanceData, openingBalance: number, openedAt = "2026-01-01") {
  const id = crypto.randomUUID();
  data.accounts.push({ id, name: "Synthetic bank", kind: "bank", currency: "EUR", openingBalance, active: true, openedAt, notes: "" });
  return id;
}
function posting(data: FinanceData, accountId: string, date: string, amount: number, extra: Partial<Transaction> = {}): Transaction {
  return {
    id: crypto.randomUUID(), date, amount, description: "Synthetic December card purchase (20/12/2026)",
    categoryId: data.categories.find((item) => item.kind === "expense")!.id,
    paymentMethodId: data.paymentMethods.find((item) => item.kind === "card")!.id,
    accountId, kind: "expense", currency: "EUR", planned: false, notes: "Synthetic notes",
    createdAt: stamp, updatedAt: stamp, ...extra,
  };
}

describe("postings across the calendar-year boundary", () => {
  it("uses the actual debit date, exposes January and preserves exact posted rows once across consecutive rollovers", () => {
    let current = createEmptyFinanceData(2026);
    const id = account(current, 1_000);
    const entries = [
      posting(current, id, "2026-12-31", 50, { dueDate: "2027-01-15" }),
      posting(current, id, "2027-01-15", 100, { dueDate: "2026-12-20" }),
      posting(current, id, "2027-01-15", 150),
      posting(current, id, "2027-02-15", 25),
      posting(current, id, "2028-01-15", 20),
      posting(current, id, "2027-01-31", 40, { planned: true }),
    ];
    // Exercise the same validated command used by the editor; dates are not interpreted from description.
    for (const tx of entries) current = applyFinanceCommand(current, { type: "addTransaction", value: tx });
    const frozen = structuredClone(current);
    expect(transactionPostingMonths(current)).toEqual([
      ...Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, "0")}`),
      "2027-01", "2027-02", "2028-01",
    ]);
    expect(accountBalance(current, id)).toBe(950);
    expect(accountBalance(current, id, "2027-01-31")).toBe(950);
    expect(computeDashboard(current)).toMatchObject({ liquidBalance: 950, yearExpenses: 50, yearIncome: 0 });
    expect(createAnnualSummary(current)).toMatchObject({ year: 2026, liquidBalance: 950, expenses: 50 });

    const next = financeDataSchema.parse(createRolloverFinanceData(current));
    expect(current).toEqual(frozen);
    expect(next.accounts[0].openingBalance).toBe(950);
    expect(next.transactions).toEqual(current.transactions.slice(1));
    expect(new Set(next.transactions.map((item) => item.id)).size).toBe(5);
    expect(accountBalance(next, id, "2027-01-14")).toBe(950);
    expect(accountBalance(next, id, "2027-01-15")).toBe(700);
    expect(computeDashboard(next)).toMatchObject({ liquidBalance: 675, yearExpenses: 275 });
    expect(next.annualSummaries[0]).toMatchObject({ year: 2026, liquidBalance: 950, expenses: 50 });
    const after = financeDataSchema.parse(createRolloverFinanceData(next));
    expect(after.accounts[0].openingBalance).toBe(675);
    expect(after.transactions).toEqual([current.transactions[4]]);
    expect(computeDashboard(after)).toMatchObject({ liquidBalance: 655, yearExpenses: 20 });
  });

  it("carries shared and property detail without folding future cash debits into the old balance or duplicating shared debts", () => {
    let data = createEmptyFinanceData(2026);
    const id = account(data, 800);
    const propertyId = crypto.randomUUID();
    data.properties.push({ id: propertyId, name: "Synthetic house", kind: "house", ownershipShare: 1, purchasePrice: 100_000, active: true, notes: "" });
    const earlier = posting(data, id, "2026-12-20", 60, { shared: true, sharedPaidBy: "owner", sharedSettled: false });
    const later = posting(data, id, "2027-01-15", 120, { propertyId, shared: true, sharedPaidBy: "owner", sharedSettled: false });
    data = applyFinanceCommand(data, { type: "addTransaction", value: earlier });
    data = applyFinanceCommand(data, { type: "addTransaction", value: later });
    const split = data.sharedExpenses.find((item) => item.transactionId === later.id)!;
    data = applyFinanceCommand(data, { type: "updateSharedExpense", value: { ...split, ownerShare: 80, partnerShare: 40 } });
    expect(computeDashboard(data)).toMatchObject({ liquidBalance: 740, yearExpenses: 60, propertyExpenses: 0, sharedBalance: 70 });
    const next = financeDataSchema.parse(createRolloverFinanceData(data));
    expect(next.transactions).toEqual([data.transactions.find((t) => t.id === later.id)]);
    expect(next.propertyEntries).toEqual(data.propertyEntries);
    expect(next.sharedExpenses).toHaveLength(2);
    expect(next.sharedExpenses.find((item) => item.transactionId === later.id)).toEqual(data.sharedExpenses.find((item) => item.transactionId === later.id));
    expect(next.sharedExpenses.filter((item) => item.date === "2027-01-15")).toEqual([expect.objectContaining({ ownerShare: 80, partnerShare: 40, transactionId: later.id })]);
    expect(accountBalance(next, id, "2027-01-14")).toBe(740);
    expect(accountBalance(next, id, "2027-01-15")).toBe(620);
    expect(next.sharedExpenses.filter((item) => !item.transactionId)).toHaveLength(1);
    expect(next.propertyAnnualSummaries[0]).toMatchObject({ year: 2026, expenses: 0 });
    expect(computeDashboard(next)).toMatchObject({ liquidBalance: 620, yearExpenses: 120, propertyExpenses: 120, sharedBalance: 70 });
  });

  it("keeps a confirmed January occurrence once and regenerates only the unpaid schedule", () => {
    const data = createEmptyFinanceData(2026);
    const id = account(data, 1_000);
    const planId = crypto.randomUUID();
    const tx = posting(data, id, "2027-01-15", 90, { recurringId: planId, dueDate: "2027-01-15" });
    data.transactions.push(tx);
    data.recurringItems.push({
      id: planId, name: "Synthetic plan", kind: "installment", direction: "expense", amount: 90,
      frequency: "monthly", nextDueDate: "2027-02-15", active: true, remainingInstallments: 2,
      categoryId: tx.categoryId, paymentMethodId: tx.paymentMethodId, accountId: id, notes: "",
    });
    const next = financeDataSchema.parse(createRolloverFinanceData(data));
    expect(next.transactions.filter((item) => !item.planned)).toEqual([tx]);
    expect(next.transactions.filter((item) => item.planned).map((item) => item.date)).toEqual(["2027-02-15", "2027-03-15"]);
    expect(next.recurringItems[0].remainingInstallments).toBe(2);
    expect(next.accounts[0].openingBalance).toBe(1_000);
  });

  it("keeps transfers neutral and does not include a new account's opening balance in the prior year", () => {
    const data = createEmptyFinanceData(2026);
    const source = account(data, 1_000);
    const dest = account(data, 80, "2027-01-01");
    data.transactions.push(posting(data, source, "2027-01-15", 100, {
      kind: "transfer", cashFlowDirection: "neutral", destinationAccountId: dest,
    }));
    expect(computeDashboard(data)).toMatchObject({ liquidBalance: 1_000, yearIncome: 0, yearExpenses: 0 });
    const next = financeDataSchema.parse(createRolloverFinanceData(data));
    expect(next.accounts.map((item) => item.openingBalance)).toEqual([1_000, 80]);
    expect(accountBalance(next, source)).toBe(900);
    expect(accountBalance(next, dest)).toBe(180);
    expect(computeDashboard(next)).toMatchObject({ liquidBalance: 1_080, yearIncome: 0, yearExpenses: 0 });
  });

  it("preserves vehicle detail and investment quantity while keeping their future cash effect out of 2026", () => {
    let data = createEmptyFinanceData(2026);
    const id = account(data, 1_000);
    const vehicleId = crypto.randomUUID();
    data.vehicles.push({ id: vehicleId, name: "Synthetic car", manufacturer: "", model: "", fuelType: "petrol", active: true, notes: "" });
    const fuelId = crypto.randomUUID();
    data = applyFinanceCommand(data, { type: "addVehicleEntry", value: {
      id: fuelId, vehicleId, date: "2027-01-15", kind: "fuel", description: "Synthetic fuel debit", amount: 65,
      distanceKm: 500, odometerKm: 10_000, fuelLiters: 40, fuelType: "petrol", vendor: "Synthetic vendor",
      categoryId: data.categories[4].id, paymentMethodId: data.paymentMethods[1].id, accountId: id, notes: "",
    } });
    const investmentId = crypto.randomUUID();
    data.investments.push({ id: investmentId, name: "Synthetic fund", kind: "fund", openedAt: "2026-01-01", currency: "EUR", active: true, provider: "", notes: "" });
    data.investmentEntries.push({
      id: crypto.randomUUID(), investmentId, date: "2026-12-20", kind: "valuation", amount: 100, description: "Closing observation", notes: "",
    });
    data = applyFinanceCommand(data, { type: "addInvestmentEntry", value: {
      id: crypto.randomUUID(), investmentId, date: "2027-01-15", kind: "contribution", amount: 25, quantity: 1,
      description: "Future posting", categoryId: data.categories[8].id, paymentMethodId: data.paymentMethods[0].id, accountId: id, notes: "",
    } });
    expect(computeDashboard(data)).toMatchObject({ liquidBalance: 1_000, investmentValue: 100, yearExpenses: 0 });
    const next = financeDataSchema.parse(createRolloverFinanceData(data));
    expect(next.vehicleEntries.find((item) => item.id === fuelId)).toEqual(data.vehicleEntries[0]);
    expect(next.investmentEntries.find((item) => item.date === "2027-01-15")).toEqual(data.investmentEntries.find((item) => item.date === "2027-01-15"));
    expect(next.transactions).toEqual(data.transactions);
    expect(next.vehicleAnnualSummaries[0].totalCosts).toBe(0);
    expect(next.investmentAnnualSummaries[0].contributions).toBe(0);
    expect(computeDashboard(next)).toMatchObject({ liquidBalance: 910, investmentValue: 125, yearExpenses: 65 });
  });

  it("blocks an already closed account on a future posting instead of creating an inconsistent archive", () => {
    const data = createEmptyFinanceData(2026);
    const id = account(data, 800);
    data.accounts[0].active = false;
    data.accounts[0].closedAt = "2026-12-10";
    data.transactions.push(posting(data, id, "2027-01-15", 10));
    expect(() => createRolloverFinanceData(data)).toThrow("ROLLOVER_FUTURE_LINK_INVALID");
  });

  it("refuses a broken future link without modifying the source", () => {
    const data = createEmptyFinanceData(2026);
    const id = account(data, 1_000);
    data.transactions.push(posting(data, id, "2027-01-15", 100, { sharedExpenseId: crypto.randomUUID() }));
    const before = structuredClone(data);
    expect(() => createRolloverFinanceData(data)).toThrow("ROLLOVER_FUTURE_LINK_INVALID");
    expect(data).toEqual(before);
  });
});
