import type { FinanceData } from "./models";
import { activeYearEnd } from "./yearBoundary";
import { accountIsAvailable } from "./accounts";

/** The exact stored rows after the closing date, independent of method, due date or notes. */
export function futurePostingRows(current: FinanceData) {
  const end = activeYearEnd(current);
  const transactions = current.transactions.filter((item) => item.date > end);
  return {
    transactions,
    propertyEntries: current.propertyEntries.filter((item) => item.date > end),
    investmentEntries: current.investmentEntries.filter((item) => item.date > end),
    vehicleEntries: current.vehicleEntries.filter((item) => item.date > end),
    sharedExpenses: current.sharedExpenses.filter((item) => item.date > end),
    propertyWaterReadings: current.propertyWaterReadings.filter((item) => item.periodStart > end),
  };
}

type FutureRows = ReturnType<typeof futurePostingRows>;

function retainRequiredIds<T extends { id: string }>(items: readonly T[], ids: Set<string>): T[] {
  const found = items.filter((item) => ids.has(item.id));
  if (found.length !== ids.size || new Set(found.map((item) => item.id)).size !== ids.size) throw new Error("ROLLOVER_FUTURE_LINK_INVALID");
  return found;
}

function idsOf(values: readonly (string | undefined)[]): Set<string> {
  return new Set(values.filter((value): value is string => value !== undefined));
}

/** Keep original linked rows and catalogs, including inactive objects still referenced by a future posting.
 * Refuse inconsistent links rather than losing a record or inventing a relationship. */
export function futurePostingReferences(current: FinanceData, rows: FutureRows) {
  const transactions = new Map(rows.transactions.map((transaction) => [transaction.id, transaction]));
  if (transactions.size !== rows.transactions.length) throw new Error("ROLLOVER_FUTURE_LINK_INVALID");
  const checkLinks = (entries: readonly { id: string; date: string; transactionId?: string }[], key: "propertyEntryId" | "investmentEntryId" | "vehicleEntryId" | "sharedExpenseId") => {
    const byId = new Map(entries.map((entry) => [entry.id, entry]));
    if (byId.size !== entries.length) throw new Error("ROLLOVER_FUTURE_LINK_INVALID");
    for (const transaction of rows.transactions) {
      const id = transaction[key];
      if (!id) continue;
      const entry = byId.get(id);
      if (!entry || entry.date !== transaction.date || (entry.transactionId && entry.transactionId !== transaction.id)) {
        throw new Error("ROLLOVER_FUTURE_LINK_INVALID");
      }
    }
    const owners = new Set<string>();
    for (const entry of entries) {
      if (!entry.transactionId) continue;
      if (owners.has(entry.transactionId)) throw new Error("ROLLOVER_FUTURE_LINK_INVALID");
      owners.add(entry.transactionId);
      const transaction = transactions.get(entry.transactionId);
      if (!transaction || transaction.date !== entry.date || (transaction[key] && transaction[key] !== entry.id)) {
        throw new Error("ROLLOVER_FUTURE_LINK_INVALID");
      }
    }
  };
  checkLinks(rows.propertyEntries, "propertyEntryId");
  checkLinks(rows.investmentEntries, "investmentEntryId");
  checkLinks(rows.vehicleEntries, "vehicleEntryId");
  checkLinks(rows.sharedExpenses, "sharedExpenseId");

  const recurringIds = idsOf(rows.transactions.map((item) => item.recurringId));
  const recurring = retainRequiredIds(current.recurringItems, recurringIds);
  const plans = new Map(recurring.map((item) => [item.id, item]));
  for (const transaction of rows.transactions) {
    if (!transaction.planned || !transaction.recurringId) continue;
    const plan = plans.get(transaction.recurringId)!;
    if (!plan.active || plan.remainingInstallments === 0) throw new Error("ROLLOVER_FUTURE_LINK_INVALID");
  }
  const accountIds = idsOf([
    ...rows.transactions.flatMap((item) => [item.accountId, item.destinationAccountId]),
    ...rows.propertyEntries.map((item) => item.accountId),
    ...rows.investmentEntries.map((item) => item.accountId),
    ...rows.vehicleEntries.map((item) => item.accountId),
    ...rows.sharedExpenses.map((item) => item.accountId),
    ...recurring.map((item) => item.accountId),
  ]);
  const propertyIds = idsOf([
    ...rows.transactions.map((item) => item.propertyId), ...rows.propertyEntries.map((item) => item.propertyId),
    ...rows.propertyWaterReadings.map((item) => item.propertyId), ...recurring.map((item) => item.propertyId),
  ]);
  const investmentIds = idsOf([
    ...rows.transactions.map((item) => item.investmentId), ...rows.investmentEntries.map((item) => item.investmentId),
    ...recurring.map((item) => item.investmentId),
  ]);
  const investments = new Map(current.investments.map((item) => [item.id, item]));
  for (const id of investmentIds) {
    const investment = investments.get(id);
    if (!investment) throw new Error("ROLLOVER_FUTURE_LINK_INVALID");
    if (investment.parentInvestmentId) investmentIds.add(investment.parentInvestmentId);
  }
  const vehicleIds = idsOf([
    ...rows.transactions.map((item) => item.vehicleId), ...rows.vehicleEntries.map((item) => item.vehicleId),
    ...recurring.map((item) => item.vehicleId),
  ]);
  retainRequiredIds(current.accounts, accountIds);
  const accounts = new Map(current.accounts.map((account) => [account.id, account]));
  for (const transaction of rows.transactions) {
    for (const id of [transaction.accountId, transaction.destinationAccountId]) {
      if (!id) continue; // A previously unresolved account remains unresolved, never invented.
      const account = accounts.get(id)!;
      if (!accountIsAvailable(account, transaction.date) || account.currency !== transaction.currency) {
        throw new Error("ROLLOVER_FUTURE_LINK_INVALID");
      }
    }
  }
  retainRequiredIds(current.properties, propertyIds);
  retainRequiredIds(current.vehicles, vehicleIds);
  return { accountIds, propertyIds, investmentIds, vehicleIds, recurringIds };
}
