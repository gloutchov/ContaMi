import type { FinanceData, Investment, InvestmentEntry } from "./models";
import { canInferOpeningInvestmentUnits, investmentUnitGapBetween, investmentUnitOpeningIndex } from "./investmentUnitOpening";

export type InvestmentCorrectionKind = "contribution_correction" | "withdrawal_correction";
export type LinkedInvestmentMovementKind = "contribution" | "withdrawal";
export const ROLLOVER_OPENING_VALUATION_DESCRIPTION = "Opening valuation / Valutazione iniziale";

export function isRolloverOpeningValuation(entry: InvestmentEntry): boolean {
  return entry.kind === "valuation" && entry.description === ROLLOVER_OPENING_VALUATION_DESCRIPTION;
}

export function isInvestmentCorrectionKind(kind: InvestmentEntry["kind"]): kind is InvestmentCorrectionKind {
  return kind === "contribution_correction" || kind === "withdrawal_correction";
}

export function isLinkedInvestmentMovementKind(kind: InvestmentEntry["kind"]): kind is LinkedInvestmentMovementKind {
  return kind === "contribution" || kind === "withdrawal";
}

export function investmentEntryMovementKind(kind: InvestmentEntry["kind"]): LinkedInvestmentMovementKind | undefined {
  if (kind === "contribution" || kind === "contribution_correction") return "contribution";
  if (kind === "withdrawal" || kind === "withdrawal_correction") return "withdrawal";
  return undefined;
}

function investmentValueEntryOrder(kind: InvestmentEntry["kind"]): number {
  if (kind === "contribution") return 0;
  if (kind === "withdrawal") return 1;
  if (kind === "valuation") return 2;
  return 3;
}

export interface InvestmentMovementEvent {
  date: string;
  kind: "contribution" | "withdrawal";
  amount: number;
  correction: boolean;
  orderKey: string;
  /** Undated balance information from an annual summary; date is a reporting boundary, not a transaction. */
  aggregate?: true;
}

export interface InvestmentMovementTotals {
  initialCapital: number | null;
  subsequentContributions: number | null;
  liquidations: number;
  balance: number;
}

const emptyMovementTotals = (): InvestmentMovementTotals => ({
  initialCapital: 0,
  subsequentContributions: 0,
  liquidations: 0,
  balance: 0,
});

export function addInvestmentMovementTotals(
  left: InvestmentMovementTotals,
  right: InvestmentMovementTotals,
): InvestmentMovementTotals {
  const initialCapital = left.initialCapital === null || right.initialCapital === null ? null : left.initialCapital + right.initialCapital;
  const subsequentContributions = left.subsequentContributions === null || right.subsequentContributions === null ? null : left.subsequentContributions + right.subsequentContributions;
  const liquidations = left.liquidations + right.liquidations;
  return { initialCapital, subsequentContributions, liquidations, balance: left.balance + right.balance };
}

export function pensionInvestmentIds(data: FinanceData): Set<string> {
  const pensionTypeIds = new Set(data.investmentTypes.filter((type) => type.code === "pension").map((type) => type.id));
  const ids = new Set(data.investments
    .filter((item) => item.kind === "pension" || (item.typeId && pensionTypeIds.has(item.typeId)))
    .map((item) => item.id));
  const childrenByParent = new Map<string, string[]>();
  for (const item of data.investments) {
    if (!item.parentInvestmentId) continue;
    const children = childrenByParent.get(item.parentInvestmentId) ?? [];
    children.push(item.id);
    childrenByParent.set(item.parentInvestmentId, children);
  }
  const pending = [...ids];
  for (let index = 0; index < pending.length; index += 1) {
    for (const childId of childrenByParent.get(pending[index]) ?? []) {
      if (ids.has(childId)) continue;
      ids.add(childId);
      pending.push(childId);
    }
  }
  return ids;
}

export function isPensionInvestment(data: FinanceData, item: Investment): boolean {
  return pensionInvestmentIds(data).has(item.id);
}

export function investmentChildren(data: FinanceData, investmentId: string, activeOnly = false): Investment[] {
  return data.investments.filter((item) => item.parentInvestmentId === investmentId && (!activeOnly || item.active));
}

export function confirmedInvestmentEntries(data: FinanceData, investmentId?: string) {
  const plannedTransactionIds = new Set(data.transactions.filter((item) => item.planned).map((item) => item.id));
  return [...data.investmentHistoricalEntries, ...data.investmentEntries].filter((entry) => (!investmentId || entry.investmentId === investmentId)
    && (!entry.transactionId || !plannedTransactionIds.has(entry.transactionId)));
}

export interface InvestmentUnitPoint {
  date: string;
  quantity: number | null;
  variation: number | null;
}

export function investmentUnitTimeline(data: FinanceData, investmentId: string): InvestmentUnitPoint[] {
  const entries = confirmedInvestmentEntries(data, investmentId)
    .filter((entry) => entry.kind === "unit_snapshot" || entry.kind === "contribution" || entry.kind === "withdrawal")
    .sort((left, right) => left.date.localeCompare(right.date)
      || Number(left.kind === "unit_snapshot") - Number(right.kind === "unit_snapshot")
      || left.id.localeCompare(right.id));
  if (!entries.length) return [];
  const openingIndex = investmentUnitOpeningIndex(data);
  let quantity: number | null = canInferOpeningInvestmentUnits(openingIndex, entries[0]) ? 0 : null;
  let currentDate: string | undefined;
  let openingQuantity: number | null = null;
  const points: InvestmentUnitPoint[] = [];
  for (const entry of entries) {
    if (entry.date !== currentDate) {
      if (investmentUnitGapBetween(openingIndex, investmentId, currentDate, entry.date)) quantity = null;
      currentDate = entry.date;
      openingQuantity = quantity;
    }
    if (entry.kind !== "unit_snapshot" && openingIndex.incompleteYears.get(investmentId)?.has(Number(entry.date.slice(0, 4)))) {
      quantity = null;
      openingQuantity = null;
    }
    const before = quantity;
    if (entry.kind === "unit_snapshot") quantity = entry.quantity ?? null;
    else if (quantity !== null) quantity = entry.quantity === undefined
      ? null
      : Math.round((quantity + (entry.kind === "contribution" ? entry.quantity : -entry.quantity)) * 100_000_000) / 100_000_000;
    if (entry.kind !== "unit_snapshot" && before === null && !points.length) continue;
    if (quantity !== null && quantity < -0.000_000_01) throw new Error("NEGATIVE_INVESTMENT_QUANTITY");
    const variation = openingQuantity === null || quantity === null ? null
      : Math.round((quantity - openingQuantity) * 100_000_000) / 100_000_000;
    const last = points.at(-1);
    const point = { date: entry.date, quantity, variation };
    if (last?.date === entry.date) points[points.length - 1] = point;
    else points.push(point);
  }
  if (currentDate && investmentUnitGapBetween(openingIndex, investmentId, currentDate, `${data.meta.activeYear}-01-01`)) {
    const lastGap = Math.max(...(openingIndex.incompleteYears.get(investmentId) ?? []));
    points.push({ date: `${lastGap}-12-31`, quantity: null, variation: null });
  }
  return points;
}

export function investmentUnitBalance(data: FinanceData, investmentId: string): number | undefined {
  const last = investmentUnitTimeline(data, investmentId).at(-1);
  return last?.quantity ?? undefined;
}

const cents = (amount: number) => Math.round(amount * 100);

/** Each year with missing or inconsistent dated cashflow details has unreliable intrayear return/quantity history. */
export function investmentIncompleteMovementYears(data: FinanceData, investmentId: string): Set<number> {
  const details = confirmedInvestmentEntries(data, investmentId);
  return new Set(data.investmentAnnualSummaries.filter((summary) => summary.investmentId === investmentId
    && summary.year < data.meta.activeYear
    && (["contribution", "withdrawal"] as const).some((kind) => {
      const annualAmount = kind === "contribution" ? summary.contributions : summary.withdrawals;
      const datedAmount = details.filter((entry) => entry.kind === kind && entry.date.startsWith(String(summary.year)))
        .reduce((sum, entry) => sum + entry.amount, 0);
      return cents(annualAmount) !== cents(datedAmount);
    })).map((summary) => summary.year));
}

export function investmentPositionHasIncompleteHistory(data: FinanceData, investmentId: string): boolean {
  const children = investmentChildren(data, investmentId);
  return children.length ? children.some((child) => investmentPositionHasIncompleteHistory(data, child.id))
    : investmentIncompleteMovementYears(data, investmentId).size > 0;
}

export function investmentMovementEvents(data: FinanceData, investmentId: string): InvestmentMovementEvent[] {
  const detailed = confirmedInvestmentEntries(data, investmentId).filter((entry) => investmentEntryMovementKind(entry.kind));
  const byYear = new Map<number, InvestmentEntry[]>();
  for (const entry of detailed) {
    const year = Number(entry.date.slice(0, 4));
    const rows = byYear.get(year) ?? [];
    rows.push(entry);
    byYear.set(year, rows);
  }
  const summaries = new Map(data.investmentAnnualSummaries.filter((item) => item.investmentId === investmentId).map((summary) => [summary.year, summary]));
  const events: InvestmentMovementEvent[] = [];
  const pushDetail = (entry: InvestmentEntry, kind: LinkedInvestmentMovementKind) => {
    const correction = isInvestmentCorrectionKind(entry.kind);
    events.push({ date: entry.date, kind, amount: entry.amount, correction, orderKey: `${kind === "contribution" ? 0 : 1}-${correction ? 1 : 0}-entry-${entry.id}` });
  };
  for (const year of new Set([...byYear.keys(), ...summaries.keys()])) {
    const rows = byYear.get(year) ?? [];
    const summary = summaries.get(year);
    for (const kind of ["contribution", "withdrawal"] as const) {
      const normalRows = rows.filter((entry) => entry.kind === kind);
      const annualAmount = kind === "contribution" ? summary?.contributions : summary?.withdrawals;
      const normalAmount = normalRows.reduce((sum, entry) => sum + entry.amount, 0);
      // A zero in legacy imported consuntivi may mean an absent component. The existing
      // compatibility rule uses recorded details once, never a zero summary in addition.
      // Such a mismatch remains incomplete coverage for quantities and period returns.
      const useSummary = annualAmount !== undefined && annualAmount > 0 && (year < data.meta.activeYear || normalRows.length === 0);
      // Conflicting detail exceeding the authoritative historical annual amount is preserved for inspection,
      // but it cannot also be posted to totals. Incomplete subsets use an explicitly aggregate residual.
      const conflicting = useSummary && cents(normalAmount) > cents(annualAmount!);
      if (!conflicting) normalRows.forEach((entry) => pushDetail(entry, kind));
      if (useSummary) {
        const residual = conflicting ? annualAmount! : Math.max(0, cents(annualAmount! - normalAmount) / 100);
        if (residual > 0) events.push({ date: `${year}-12-31`, kind, amount: residual, correction: false,
          orderKey: `${kind === "contribution" ? 0 : 1}-summary-${year}`, aggregate: true });
      }
      rows.filter((entry) => isInvestmentCorrectionKind(entry.kind) && investmentEntryMovementKind(entry.kind) === kind)
        .forEach((entry) => pushDetail(entry, kind));
    }
  }
  return events.sort((left, right) => left.date.localeCompare(right.date) || left.orderKey.localeCompare(right.orderKey));
}

export function investmentMovementTotals(data: FinanceData, investmentId: string): InvestmentMovementTotals {
  const events = investmentMovementEvents(data, investmentId);
  const normalContributions = events.filter((event) => event.kind === "contribution" && !event.correction);
  const first = normalContributions[0];
  const initialUnknown = first !== undefined && normalContributions.some((event) => event.aggregate && event.date.slice(0, 4) <= first.date.slice(0, 4));
  const contributions = events.filter((event) => event.kind === "contribution").reduce((sum, event) => sum + event.amount, 0);
  const liquidations = events.filter((event) => event.kind === "withdrawal").reduce((sum, event) => sum + event.amount, 0);
  const initialCapital = initialUnknown ? null : first?.amount ?? 0;
  return { initialCapital, subsequentContributions: initialCapital === null ? null : contributions - initialCapital,
    liquidations, balance: contributions - liquidations };
}

function valueAfterSummary(
  entries: InvestmentEntry[], summaries: FinanceData["investmentAnnualSummaries"], activeYear: number,
): number {
  const start = summaries.filter((summary) => summary.year < activeYear
    || !entries.some((entry) => entry.date.startsWith(String(summary.year)) && (entry.kind === "contribution" || entry.kind === "withdrawal"
      || (entry.kind === "valuation" && !isRolloverOpeningValuation(entry)))))
    .sort((a, b) => a.year - b.year).at(-1);
  return entries.filter((entry) => (!start || (entry.date > `${start.year}-12-31` && !isRolloverOpeningValuation(entry)))
      && (entry.kind === "contribution" || entry.kind === "withdrawal" || entry.kind === "valuation"))
    .sort((left, right) => left.date.localeCompare(right.date) || investmentValueEntryOrder(left.kind) - investmentValueEntryOrder(right.kind) || left.id.localeCompare(right.id))
    .reduce((value, entry) => {
      if (entry.kind === "contribution") return value + entry.amount;
      if (entry.kind === "withdrawal") return Math.max(0, value - entry.amount);
      return entry.amount;
    }, start?.closingValue ?? 0);
}

export function latestInvestmentValue(data: FinanceData, investmentId: string): number {
  return valueAfterSummary(confirmedInvestmentEntries(data, investmentId),
    data.investmentAnnualSummaries.filter((summary) => summary.investmentId === investmentId), data.meta.activeYear);
}

export type InvestmentValueTrend = "up" | "down";

export function investmentValuationTrend(data: FinanceData, investmentId: string): InvestmentValueTrend | undefined {
  const valuations = confirmedInvestmentEntries(data, investmentId).filter((entry) => entry.kind === "valuation" && !isRolloverOpeningValuation(entry));
  const valuationYears = new Set(valuations.map((entry) => Number(entry.date.slice(0, 4))));
  const summaries = data.investmentAnnualSummaries.filter((summary) => summary.investmentId === investmentId)
    // Annual-only values are fallback observations; do not hide genuine dated valuations or add a fake opening point.
    .filter((summary) => {
      if (summary.closingValueObservedAt !== undefined) return !valuations.some((entry) => entry.date === summary.closingValueObservedAt);
      // A newer annual closing balance without an observation date is not a newer valuation.
      // Older annual-only balances remain a legacy comparison fallback before actual observations.
      return !valuationYears.has(summary.year) && !valuations.some((entry) => entry.date <= `${summary.year}-12-31`);
    });
  const observations = [
    ...summaries.map((summary) => ({ date: summary.closingValueObservedAt ?? `${summary.year}-12-31`, orderKey: `0-summary-${summary.year}`, value: summary.closingValue })),
    ...valuations.map((entry) => ({ date: entry.date, orderKey: `1-valuation-${entry.id}`, value: entry.amount })),
  ].sort((left, right) => left.date.localeCompare(right.date) || left.orderKey.localeCompare(right.orderKey));
  if (observations.length < 2) return undefined;
  const previous = observations.at(-2)!.value;
  const current = observations.at(-1)!.value;
  if (current > previous + 0.005) return "up";
  if (current < previous - 0.005) return "down";
  return undefined;
}

export function investmentInvestedCapital(data: FinanceData, investmentId: string): number {
  return Math.max(0, investmentMovementTotals(data, investmentId).balance);
}

export function investmentPositionValue(data: FinanceData, investment: Investment): number {
  const children = investmentChildren(data, investment.id);
  return children.length
    ? children.filter((child) => child.active).reduce((sum, child) => sum + investmentPositionValue(data, child), 0)
    : latestInvestmentValue(data, investment.id);
}

export function investmentPositionInvestedCapital(data: FinanceData, investment: Investment): number {
  const children = investmentChildren(data, investment.id);
  return children.length
    ? children.filter((child) => child.active).reduce((sum, child) => sum + investmentPositionInvestedCapital(data, child), 0)
    : investmentInvestedCapital(data, investment.id);
}

export function investmentPositionMovementTotals(data: FinanceData, investment: Investment): InvestmentMovementTotals {
  const children = investmentChildren(data, investment.id);
  return children.length
    ? children.filter((child) => child.active).reduce(
      (totals, child) => addInvestmentMovementTotals(totals, investmentPositionMovementTotals(data, child)),
      emptyMovementTotals(),
    )
    : investmentMovementTotals(data, investment.id);
}

export function investmentPositionIsLoss(data: FinanceData, investment: Investment): boolean {
  return investmentPositionValue(data, investment) < investmentPositionInvestedCapital(data, investment);
}

export function investmentPositionResult(data: FinanceData, investment: Investment): { amount: number; rate?: number } {
  const capital = investmentPositionMovementTotals(data, investment).balance;
  const amount = investmentPositionValue(data, investment) - capital;
  return { amount, rate: capital > 0 ? amount / capital : undefined };
}

export function pensionPlans(data: FinanceData): Investment[] {
  const pensionIds = pensionInvestmentIds(data);
  return data.investments.filter((item) => pensionIds.has(item.id)
    && (!item.parentInvestmentId || !pensionIds.has(item.parentInvestmentId)));
}

export function pensionCompartments(data: FinanceData, pensionId?: string): Investment[] {
  const pensionIds = pensionInvestmentIds(data);
  return data.investments.filter((item) => pensionIds.has(item.id)
    && Boolean(item.parentInvestmentId)
    && (!pensionId || item.parentInvestmentId === pensionId));
}

export function selectableFinancialPositions(data: FinanceData): Investment[] {
  const pensionIds = pensionInvestmentIds(data);
  return data.investments.filter((item) => {
    if (!item.active || investmentChildren(data, item.id).length) return false;
    if (!pensionIds.has(item.id)) return true;
    return Boolean(item.parentInvestmentId && pensionIds.has(item.parentInvestmentId));
  });
}

export function regularInvestments(data: FinanceData): Investment[] {
  const pensionIds = pensionInvestmentIds(data);
  return data.investments.filter((item) => !pensionIds.has(item.id));
}

export function portfolioValues(data: FinanceData): { investments: number; pensions: number; combined: number } {
  const pensionIds = pensionInvestmentIds(data);
  const parents = new Set(data.investments.flatMap((item) => item.parentInvestmentId ? [item.parentInvestmentId] : []));
  const entriesByInvestment = new Map<string, InvestmentEntry[]>();
  for (const entry of confirmedInvestmentEntries(data)) {
    const entries = entriesByInvestment.get(entry.investmentId) ?? [];
    entries.push(entry);
    entriesByInvestment.set(entry.investmentId, entries);
  }
  const summariesByInvestment = new Map<string, FinanceData["investmentAnnualSummaries"]>();
  for (const summary of data.investmentAnnualSummaries) {
    const summaries = summariesByInvestment.get(summary.investmentId) ?? [];
    summaries.push(summary);
    summariesByInvestment.set(summary.investmentId, summaries);
  }
  const valueByInvestment = new Map<string, number>();
  for (const investmentId of new Set([...entriesByInvestment.keys(), ...summariesByInvestment.keys()])) {
    valueByInvestment.set(investmentId, valueAfterSummary(entriesByInvestment.get(investmentId) ?? [], summariesByInvestment.get(investmentId) ?? [], data.meta.activeYear));
  }
  const leaves = data.investments.filter((item) => item.active && !parents.has(item.id));
  const pensions = leaves.filter((item) => pensionIds.has(item.id)).reduce((sum, item) => sum + (valueByInvestment.get(item.id) ?? 0), 0);
  const investments = leaves.filter((item) => !pensionIds.has(item.id)).reduce((sum, item) => sum + (valueByInvestment.get(item.id) ?? 0), 0);
  return { investments, pensions, combined: investments + pensions };
}
