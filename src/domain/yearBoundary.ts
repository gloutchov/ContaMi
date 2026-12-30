import type { FinanceData, Transaction } from "./models";

/** Posting date, not competence/due date or the description, determines the cash year. */
export function activeYearEnd(data: Pick<FinanceData, "meta">): string {
  return `${data.meta.activeYear}-12-31`;
}

export function throughActiveYear(data: Pick<FinanceData, "meta">, date?: string): string {
  const end = activeYearEnd(data);
  return date && date < end ? date : end;
}

/** Visible posting months: the active year, next January, and any later stored postings. */
export function transactionPostingMonths(data: FinanceData): string[] {
  const year = data.meta.activeYear;
  const months = Array.from({ length: 12 }, (_, index) => `${year}-${String(index + 1).padStart(2, "0")}`);
  const later = new Set<string>();
  if (year < 9999) later.add(`${year + 1}-01`);
  for (const transaction of data.transactions) {
    if (transaction.date > activeYearEnd(data)) later.add(transaction.date.slice(0, 7));
  }
  return [...months, ...[...later].sort()];
}

export function isFutureYearPosting(data: Pick<FinanceData, "meta">, transaction: Pick<Transaction, "date">): boolean {
  return transaction.date > activeYearEnd(data);
}

/** Read-only projection. Future postings and their explicit linked details are not part of this year's balances. */
export function financeDataThroughYearEnd(data: FinanceData): FinanceData {
  const end = activeYearEnd(data);
  const future = data.transactions.filter((item) => item.date > end);
  const ids = new Set(future.map((item) => item.id));
  const propertyIds = new Set(future.map((item) => item.propertyEntryId).filter(Boolean));
  const investmentIds = new Set(future.map((item) => item.investmentEntryId).filter(Boolean));
  const vehicleIds = new Set(future.map((item) => item.vehicleEntryId).filter(Boolean));
  const sharedIds = new Set(future.map((item) => item.sharedExpenseId).filter(Boolean));
  const within = (item: { id: string; date: string; transactionId?: string }, directIds: Set<string | undefined>) =>
    item.date <= end && !directIds.has(item.id) && (!item.transactionId || !ids.has(item.transactionId));
  return {
    ...data,
    transactions: data.transactions.filter((item) => item.date <= end),
    propertyEntries: data.propertyEntries.filter((item) => within(item, propertyIds)),
    investmentEntries: data.investmentEntries.filter((item) => within(item, investmentIds)),
    vehicleEntries: data.vehicleEntries.filter((item) => within(item, vehicleIds)),
    sharedExpenses: data.sharedExpenses.filter((item) => within(item, sharedIds)),
    propertyWaterReadings: data.propertyWaterReadings.filter((item) => item.periodStart <= end),
  };
}
