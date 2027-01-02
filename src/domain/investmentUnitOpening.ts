import type { FinanceData, InvestmentEntry } from "./models";

export interface InvestmentUnitOpeningIndex {
  earliestOtherEntryDate: Map<string, string>;
  earliestSummaryYear: Map<string, number>;
  incompleteYears: Map<string, Set<number>>;
}

export function investmentUnitOpeningIndex(data: Pick<FinanceData, "investmentEntries" | "investmentHistoricalEntries" | "investmentAnnualSummaries" | "transactions" | "meta">): InvestmentUnitOpeningIndex {
  const earliestOtherEntryDate = new Map<string, string>();
  const earliestSummaryYear = new Map<string, number>();
  const incompleteYears = new Map<string, Set<number>>();
  const planned = new Set(data.transactions.filter((item) => item.planned).map((item) => item.id));
  const amounts = new Map<string, { contribution: number; withdrawal: number }>();
  for (const entry of [...data.investmentHistoricalEntries, ...data.investmentEntries]) {
    if (entry.transactionId && planned.has(entry.transactionId)) continue;
    if (entry.kind === "contribution" || entry.kind === "withdrawal") {
      const key = `${entry.investmentId}:${entry.date.slice(0, 4)}`;
      const value = amounts.get(key) ?? { contribution: 0, withdrawal: 0 };
      value[entry.kind] += entry.amount;
      amounts.set(key, value);
    }
    if (entry.kind !== "valuation" && entry.kind !== "contribution_correction" && entry.kind !== "withdrawal_correction") continue;
    const previous = earliestOtherEntryDate.get(entry.investmentId);
    if (!previous || entry.date < previous) earliestOtherEntryDate.set(entry.investmentId, entry.date);
  }
  for (const summary of data.investmentAnnualSummaries) {
    const previous = earliestSummaryYear.get(summary.investmentId);
    if (previous === undefined || summary.year < previous) earliestSummaryYear.set(summary.investmentId, summary.year);
    const value = amounts.get(`${summary.investmentId}:${summary.year}`);
    if (summary.year < data.meta.activeYear && (
      Math.round((value?.contribution ?? 0) * 100) !== Math.round(summary.contributions * 100)
      || Math.round((value?.withdrawal ?? 0) * 100) !== Math.round(summary.withdrawals * 100)
    )) {
      const years = incompleteYears.get(summary.investmentId) ?? new Set<number>();
      years.add(summary.year);
      incompleteYears.set(summary.investmentId, years);
    }
  }
  return { earliestOtherEntryDate, earliestSummaryYear, incompleteYears };
}

/** A first purchase can establish holdings only when no earlier position history or gap is recorded. */
export function canInferOpeningInvestmentUnits(index: InvestmentUnitOpeningIndex, firstMovement: InvestmentEntry | undefined): boolean {
  if (firstMovement?.kind !== "contribution" || firstMovement.quantity === undefined) return false;
  const { investmentId, date } = firstMovement;
  const year = Number(date.slice(0, 4));
  const summaryYear = index.earliestSummaryYear.get(investmentId);
  if (summaryYear !== undefined && summaryYear < year) return false;
  if (index.incompleteYears.get(investmentId)?.has(year)) return false;
  const otherEntryDate = index.earliestOtherEntryDate.get(investmentId);
  return otherEntryDate === undefined || otherEntryDate >= date;
}

/** Unlocated flows in a summarized year invalidate a quantity until another observed unit snapshot. */
export function investmentUnitGapBetween(index: InvestmentUnitOpeningIndex, investmentId: string, previous: string | undefined, date: string): boolean {
  return [...(index.incompleteYears.get(investmentId) ?? [])].some((year) =>
    `${year}-12-31` < date && (!previous || previous < `${year}-12-31`));
}
