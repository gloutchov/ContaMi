import { randomUUID } from "node:crypto";
import { accountBalance } from "./accounts";
import { createAnnualSummary, createEmptyFinanceData } from "./finance";
import {
  createInvestmentAnnualSummaries,
  createPropertyAnnualSummaries,
  vehicleAnnualSummariesAfterRollover,
  propertyAnnualSummariesWithLateIncome,
} from "./annualHistory";
import { investmentReturnSeries } from "./assetReturns";
import { investmentUnitBalance, isInvestmentCorrectionKind, ROLLOVER_OPENING_VALUATION_DESCRIPTION } from "./investments";
import { recurrenceAnchorDay, syncRecurringLink, syncRecurringTransactions, upsertTransactionWithLinks } from "./linkedRecords";
import type { FinanceData, InvestmentEntry, PropertyEntry, RecurringItem } from "./models";
import { confirmedSharedExpenses } from "./sharedExpenses";
import { activeYearEnd, financeDataThroughYearEnd } from "./yearBoundary";
import { futurePostingReferences, futurePostingRows } from "./futurePostings";
import { financedVehicleIds } from "./vehicleCosts";

function latestEntry<T extends PropertyEntry | InvestmentEntry>(entries: T[], id: string, foreignKey: "propertyId" | "investmentId"): T | undefined {
  return entries
    .filter((entry) => entry[foreignKey as keyof T] === id && entry.kind === "valuation")
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

function advanceRecurringDate(date: Date, frequency: RecurringItem["frequency"], anchorDay: number): void {
  if (frequency === "weekly") {
    date.setUTCDate(date.getUTCDate() + 7);
    return;
  }
  const monthStep = frequency === "monthly" ? 1 : frequency === "quarterly" ? 3 : 12;
  const targetMonth = date.getUTCMonth() + monthStep;
  const targetYear = date.getUTCFullYear() + Math.floor(targetMonth / 12);
  const normalizedMonth = ((targetMonth % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, normalizedMonth + 1, 0)).getUTCDate();
  date.setUTCFullYear(targetYear, normalizedMonth, Math.min(anchorDay, lastDay));
}

function advanceDueDate(date: string, frequency: RecurringItem["frequency"], year: number, anchorDay: number): string {
  const threshold = new Date(Date.UTC(year, 0, 1));
  const current = new Date(`${date}T00:00:00Z`);
  while (current < threshold) advanceRecurringDate(current, frequency, anchorDay);
  return current.toISOString().slice(0, 10);
}

export function createRolloverFinanceData(current: FinanceData, nextYear = current.meta.activeYear + 1): FinanceData {
  if (nextYear !== current.meta.activeYear + 1) throw new Error("INVALID_ROLLOVER_YEAR");
  const closing = financeDataThroughYearEnd(current);
  const closeDate = activeYearEnd(current);
  const future = futurePostingRows(current);
  const required = futurePostingReferences(current, future);
  const next = createEmptyFinanceData(nextYear);
  // Copy the future postings and original linked detail once, before regenerating schedules.
  Object.assign(next, structuredClone(future));
  next.categories = structuredClone(current.categories);
  next.paymentMethods = structuredClone(current.paymentMethods);
  next.investmentTypes = structuredClone(current.investmentTypes);
  next.taxTypes = structuredClone(current.taxTypes);
  next.accounts = current.accounts.filter((item) => item.active || required.accountIds.has(item.id)).map((item) => ({
    ...structuredClone(item),
    openingBalance: item.openedAt > closeDate ? item.openingBalance : accountBalance(closing, item.id, closeDate),
    closedAt: item.active ? undefined : item.closedAt,
  }));
  const activeAccountIds = new Set(next.accounts.filter((item) => item.active).map((item) => item.id));
  next.accounts.forEach((item) => {
    if (item.defaultFundingAccountId && !activeAccountIds.has(item.defaultFundingAccountId)) item.defaultFundingAccountId = undefined;
  });
  next.properties = structuredClone(current.properties.filter((item) => item.active || required.propertyIds.has(item.id)));
  next.investments = structuredClone(current.investments.filter((item) => item.active || required.investmentIds.has(item.id)));
  // Retired vehicles remain in the historical registry with their original identity and metadata.
  // The active-only set below still controls recurring plans.
  next.vehicles = structuredClone(current.vehicles);
  const nextVehicleIds = new Set(next.vehicles.filter((item) => item.active).map((item) => item.id));
  const recurrenceAnchors = new Map(current.recurringItems.map((item) => [item.id, recurrenceAnchorDay(current, item)]));
  const shouldRegenerate = (item: RecurringItem) => item.active
    && item.remainingInstallments !== 0
    && (!item.endDate || item.endDate >= `${nextYear}-01-01`)
    && (!item.vehicleId || nextVehicleIds.has(item.vehicleId));
  next.recurringItems = current.recurringItems
    .filter((item) => shouldRegenerate(item) || required.recurringIds.has(item.id))
    .map((item) => ({
      ...structuredClone(item),
      nextDueDate: shouldRegenerate(item)
        ? advanceDueDate(item.nextDueDate, item.frequency, nextYear, recurrenceAnchors.get(item.id)!)
        : item.nextDueDate,
    }));
  const nextRecurringIds = new Set(next.recurringItems.map((item) => item.id));
  next.recurringRateChanges = structuredClone(current.recurringRateChanges
    .filter((item) => nextRecurringIds.has(item.recurringId)));
  const regeneratingRecurringIds = new Set(next.recurringItems.filter(shouldRegenerate).map((item) => item.id));
  const nextPropertyIds = new Set(next.properties.filter((item) => item.active).map((item) => item.id));
  const carriedPropertyIds = new Set(next.properties.map((item) => item.id));
  next.propertyHeatingReadings = structuredClone(current.propertyHeatingReadings
    .filter((reading) => carriedPropertyIds.has(reading.propertyId)));
  const yearStart = `${nextYear}-01-01`;
  closing.transactions
    .filter((transaction) => transaction.planned
      && transaction.recurringId
      && regeneratingRecurringIds.has(transaction.recurringId)
      && current.recurringItems.some((item) => item.id === transaction.recurringId && item.kind === "rent")
      && transaction.propertyId
      && nextPropertyIds.has(transaction.propertyId)
      && (transaction.dueDate ?? transaction.date) < yearStart
      && !next.transactions.some((item) => item.recurringId === transaction.recurringId
        && (item.dueDate ?? item.date) === (transaction.dueDate ?? transaction.date)))
    .forEach((transaction) => {
      upsertTransactionWithLinks(next, {
        ...structuredClone(transaction),
        propertyEntryId: undefined,
        accountId: transaction.accountId && activeAccountIds.has(transaction.accountId) ? transaction.accountId : undefined,
      });
      const recurring = next.recurringItems.find((item) => item.id === transaction.recurringId)!;
      recurring.nextDueDate = [recurring.nextDueDate, transaction.dueDate ?? transaction.date].sort()[0]!;
    });
  next.recurringItems.filter(shouldRegenerate).forEach((item) => {
    syncRecurringTransactions(next, item, recurrenceAnchors.get(item.id));
    syncRecurringLink(next, item);
  });
  // Keep generated next-year shares and carry only actual outstanding debts.
  next.sharedExpenses.push(...structuredClone(confirmedSharedExpenses(closing)
    .filter((item) => !item.settled)
    .map((item) => ({ ...item, transactionId: undefined }))));
  next.annualSummaries = [...structuredClone(current.annualSummaries), createAnnualSummary(closing)];
  next.propertyAnnualSummaries = [...propertyAnnualSummariesWithLateIncome(closing), ...createPropertyAnnualSummaries(closing)];
  const currentInvestmentSummaries = createInvestmentAnnualSummaries(closing).map((summary) => {
    const investment = current.investments.find((item) => item.id === summary.investmentId);
    const point = investment
      ? investmentReturnSeries(closing, investment, `${current.meta.activeYear}-12-31`).annual
        .find((candidate) => candidate.year === current.meta.activeYear)
      : undefined;
    if (!point) return summary;
    return {
      ...summary,
      returnRate: point.rate,
      returnMethod: point.coverage === "estimated" ? "original_dietz_estimate" as const : "linked_modified_dietz" as const,
      returnCoverage: point.coverage,
      returnPartialPeriod: point.partialPeriod,
    };
  });
  next.investmentAnnualSummaries = [...structuredClone(current.investmentAnnualSummaries), ...currentInvestmentSummaries];
  next.vehicleAnnualSummaries = vehicleAnnualSummariesAfterRollover(closing);
  // A legacy vehicle may be known as financed only through its old plan. Preserve
  // that classification if its evidence would otherwise disappear; never infer
  // a price, paid installment or down payment, or copy obsolete schedules.
  const sourceFinancedVehicleIds = financedVehicleIds(current);
  const carriedFinancedVehicleIds = financedVehicleIds(next);
  for (const vehicle of next.vehicles) {
    if (vehicle.purchasePaymentMode === undefined && sourceFinancedVehicleIds.has(vehicle.id)
      && !carriedFinancedVehicleIds.has(vehicle.id)) vehicle.purchasePaymentMode = "financed";
  }
  for (const property of next.properties.filter((item) => item.active)) {
    const entry = latestEntry(closing.propertyEntries, property.id, "propertyId");
    if (entry && !future.propertyEntries.some((item) => item.propertyId === property.id && item.date === yearStart && item.kind === "valuation")) next.propertyEntries.push({ ...structuredClone(entry), id: randomUUID(), date: `${nextYear}-01-01`, description: ROLLOVER_OPENING_VALUATION_DESCRIPTION });
  }
  for (const investment of next.investments.filter((item) => item.active)) {
    const entry = latestEntry(closing.investmentEntries.filter((candidate) => candidate.kind === "valuation"
      || candidate.kind === "contribution" || candidate.kind === "withdrawal"), investment.id, "investmentId");
    if (entry && !future.investmentEntries.some((item) => item.investmentId === investment.id && item.date === yearStart && item.kind === "valuation")) next.investmentEntries.push({ ...structuredClone(entry), id: randomUUID(), date: `${nextYear}-01-01`, description: ROLLOVER_OPENING_VALUATION_DESCRIPTION });
    const quantity = investmentUnitBalance(closing, investment.id);
    if (quantity !== undefined && !future.investmentEntries.some((item) => item.investmentId === investment.id && item.date === yearStart && item.kind === "unit_snapshot")) next.investmentEntries.push({
      id: randomUUID(), investmentId: investment.id, date: `${nextYear}-01-01`, kind: "unit_snapshot",
      amount: 0, quantity, description: "Opening unit balance / Saldo iniziale quote", notes: "",
    });
  }
  const nextInvestmentIds = new Set(next.investments.map((item) => item.id));
  next.investmentEntries.push(...structuredClone(closing.investmentEntries.filter((entry) => (
    nextInvestmentIds.has(entry.investmentId) && isInvestmentCorrectionKind(entry.kind)
  ))));
  // No confirmed posting may disappear or change date/amount when schedules are regenerated.
  const carried = new Map(next.transactions.map((item) => [item.id, item]));
  for (const transaction of future.transactions) {
    const item = carried.get(transaction.id);
    // A materialized future planned occurrence must also stay represented; do not silently drop it.
    if (transaction.planned) {
      if (!item && !next.transactions.some((candidate) => transaction.recurringId
        && candidate.recurringId === transaction.recurringId && (candidate.dueDate ?? candidate.date) === (transaction.dueDate ?? transaction.date))) {
        throw new Error("ROLLOVER_FUTURE_LINK_INVALID");
      }
      continue;
    }
    if (!item || item.planned || item.date !== transaction.date || item.amount !== transaction.amount
      || item.kind !== transaction.kind || item.accountId !== transaction.accountId
      || item.destinationAccountId !== transaction.destinationAccountId) throw new Error("ROLLOVER_FUTURE_LINK_INVALID");
  }
  next.meta.updatedAt = new Date().toISOString();
  return next;
}
