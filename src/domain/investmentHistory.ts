import { confirmedInvestmentEntries, investmentChildren, investmentMovementEvents, isRolloverOpeningValuation } from "./investments";
import type { FinanceData } from "./models";

export interface InvestmentHistoryPoint {
  year: number;
  investedValue: number;
  closingValue: number;
  contributions: number;
  withdrawals: number;
}

export interface InvestmentTimelinePoint {
  date: string;
  investedValue: number;
  closingValue: number;
  historicalAggregate?: true;
}

function ownHistory(data: FinanceData, investmentId: string): InvestmentHistoryPoint[] {
  const entries = confirmedInvestmentEntries(data, investmentId);
  const summaries = data.investmentAnnualSummaries.filter((summary) => summary.investmentId === investmentId);
  const movements = investmentMovementEvents(data, investmentId);
  const timeline = ownTimeline(data, investmentId);
  const years = [...new Set([...summaries.map((item) => item.year), ...entries.map((entry) => Number(entry.date.slice(0, 4)))])].sort((a, b) => a - b);
  let investedValue = 0;
  return years.map((year) => {
    const yearMovements = movements.filter((movement) => movement.date.startsWith(String(year)));
    const contributions = yearMovements.filter((movement) => movement.kind === "contribution").reduce((sum, movement) => sum + movement.amount, 0);
    const withdrawals = yearMovements.filter((movement) => movement.kind === "withdrawal").reduce((sum, movement) => sum + movement.amount, 0);
    investedValue = Math.max(0, investedValue + contributions - withdrawals);
    const closingValue = timeline.filter((item) => item.date <= `${year}-12-31`).at(-1)?.closingValue ?? 0;
    return { year, contributions, withdrawals, closingValue, investedValue };
  });
}

/** Never combine historical chart values across currencies without exchange-rate observations. */
export function investmentHistoryHasMixedCurrencies(data: FinanceData, investmentId: string): boolean {
  const seen = new Set<string>();
  const currencies = new Set<string>();
  const pending = [investmentId];
  while (pending.length) {
    const id = pending.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    const children = investmentChildren(data, id);
    if (children.length) pending.push(...children.map((child) => child.id));
    else {
      const investment = data.investments.find((item) => item.id === id);
      if (investment) currencies.add(investment.currency);
    }
  }
  return currencies.size > 1;
}

export function investmentValueHistory(data: FinanceData, investmentId: string): InvestmentHistoryPoint[] {
  if (investmentHistoryHasMixedCurrencies(data, investmentId)) return [];
  const children = investmentChildren(data, investmentId);
  if (!children.length) return ownHistory(data, investmentId);
  const childHistories = children.map((child) => investmentValueHistory(data, child.id));
  const years = [...new Set(childHistories.flatMap((history) => history.map((item) => item.year)))].sort((a, b) => a - b);
  return years.map((year) => {
    const point = { year, investedValue: 0, closingValue: 0, contributions: 0, withdrawals: 0 };
    for (const history of childHistories) {
      const latest = history.filter((item) => item.year <= year).at(-1);
      const exact = history.find((item) => item.year === year);
      if (latest) {
        point.investedValue += latest.investedValue;
        point.closingValue += latest.closingValue;
      }
      if (exact) {
        point.contributions += exact.contributions;
        point.withdrawals += exact.withdrawals;
      }
    }
    return point;
  });
}

function ownTimeline(data: FinanceData, investmentId: string): InvestmentTimelinePoint[] {
  const entries = confirmedInvestmentEntries(data, investmentId);
  const detailedYears = new Set(entries.filter((item) => (item.kind === "contribution" || item.kind === "withdrawal" || (item.kind === "valuation" && !isRolloverOpeningValuation(item))))
    .map((item) => Number(item.date.slice(0, 4))));
  const summaries = data.investmentAnnualSummaries.filter((item) => item.investmentId === investmentId)
    .filter((item) => item.year < data.meta.activeYear || !detailedYears.has(item.year));
  const events = [
    ...investmentMovementEvents(data, investmentId).map((movement) => ({ date: movement.date, orderKey: movement.orderKey, movement })),
    ...summaries.map((summary) => ({ date: `${summary.year}-12-31`, orderKey: `3-summary-${summary.year}`, summary })),
    // Legacy consuntivi can preserve the real last observation date even when the detailed row is absent.
    ...summaries.filter((summary) => summary.closingValueObservedAt && !entries.some((entry) => entry.kind === "valuation"
      && !isRolloverOpeningValuation(entry) && entry.date === summary.closingValueObservedAt))
      .map((summary) => ({ date: summary.closingValueObservedAt!, orderKey: `2-observation-${summary.year}`, observedValue: summary.closingValue })),
    ...entries.filter((entry) => entry.kind === "valuation" && !isRolloverOpeningValuation(entry))
      .map((valuation) => ({ date: valuation.date, orderKey: `2-valuation-${valuation.id}`, valuation })),
  ].sort((left, right) => left.date.localeCompare(right.date) || left.orderKey.localeCompare(right.orderKey));
  let investedValue = 0;
  let closingValue = 0;
  const points: InvestmentTimelinePoint[] = [];
  let date = "";
  let hasEvent = false;
  let aggregate = false;
  const flush = () => {
    if (hasEvent) points.push({ date, investedValue, closingValue, ...(aggregate ? { historicalAggregate: true } : {}) });
  };
  for (const event of events) {
    if (date !== event.date) { flush(); date = event.date; hasEvent = false; aggregate = false; }
    if ("summary" in event) {
      // Do not add a redundant year-end point when actual detailed records already reproduce the closing value.
      if (!points.length || Math.abs(closingValue - event.summary!.closingValue) > 0.005) {
        aggregate = true;
        hasEvent = true;
      }
      closingValue = event.summary!.closingValue;
    } else if ("observedValue" in event) {
      hasEvent = true;
      closingValue = event.observedValue!;
    } else if ("valuation" in event) {
      hasEvent = true;
      closingValue = event.valuation!.amount;
    } else {
      hasEvent = true;
      aggregate ||= event.movement!.aggregate === true;
      if (event.movement!.kind === "contribution") {
        investedValue += event.movement!.amount;
        if (!event.movement!.correction) closingValue += event.movement!.amount;
      } else {
        investedValue = Math.max(0, investedValue - event.movement!.amount);
        if (!event.movement!.correction) closingValue = Math.max(0, closingValue - event.movement!.amount);
      }
    }
  }
  flush();
  return points;
}

export function investmentValueTimeline(data: FinanceData, investmentId: string): InvestmentTimelinePoint[] {
  if (investmentHistoryHasMixedCurrencies(data, investmentId)) return [];
  const children = investmentChildren(data, investmentId);
  if (!children.length) return ownTimeline(data, investmentId);
  const childTimelines = children.map((child) => investmentValueTimeline(data, child.id));
  const dates = [...new Set(childTimelines.flatMap((timeline) => timeline.map((item) => item.date)))].sort();
  return dates.map((date) => childTimelines.reduce<InvestmentTimelinePoint>((point, timeline) => {
    const latest = timeline.filter((item) => item.date <= date).at(-1);
    if (latest) {
      point.investedValue += latest.investedValue;
      point.closingValue += latest.closingValue;
      if (latest.date === date && latest.historicalAggregate) point.historicalAggregate = true;
    }
    return point;
  }, { date, investedValue: 0, closingValue: 0 }));
}
