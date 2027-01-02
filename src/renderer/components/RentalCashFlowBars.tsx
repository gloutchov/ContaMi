import { relativeComparisonTone } from "../utils/comparisonCharts";

export interface RentalCashFlowPoint {
  date: string;
  income: number | null;
  expenses: number | null;
}

const isRecorded = (value: number | null): value is number => value !== null && Number.isFinite(value);
const GRID_POSITIONS = [0, 25, 50, 75, 100];

// One shared signed scale for both series. Only expense magnitude receives
// the compact cost-comparison tones; greater income must not be coloured red.
export function RentalCashFlowBars({ points, format, formatDate, ariaLabel, incomeLabel, expensesLabel, expenseComparisonLabel, unavailableLabel }: {
  points: RentalCashFlowPoint[];
  format: (value: number) => string;
  formatDate: (date: string) => string;
  ariaLabel: string;
  incomeLabel: string;
  expensesLabel: string;
  expenseComparisonLabel: string;
  unavailableLabel: string;
}) {
  const values = points.flatMap(({ income, expenses }) => [income, expenses]).filter(isRecorded);
  if (!values.length) return null;
  const minimum = values.reduce((result, value) => Math.min(result, value), 0);
  const maximum = values.reduce((result, value) => Math.max(result, value), 0);
  const expenseValues = points.map(({ expenses }) => expenses).filter(isRecorded);
  const expenseMinimum = expenseValues.reduce((result, value) => Math.min(result, value), Infinity);
  const expenseMaximum = expenseValues.reduce((result, value) => Math.max(result, value), -Infinity);
  const scale = maximum - minimum || 1;
  const valueY = (value: number) => (maximum - value) / scale * 100;
  const zeroY = maximum === minimum ? 100 : valueY(0);
  const recordedY = (value: number) => maximum === minimum ? 100 : valueY(value);
  const formatted = (value: number | null) => isRecorded(value) ? format(value) : unavailableLabel;
  const valueText = (value: number | null) => isRecorded(value) ? format(value) : "—";

  return <div className="rental-cash-flow-chart">
    <div className="financial-chart-legend">
      <span><svg viewBox="0 0 16 10" aria-hidden="true"><rect className="rental-income-fill" x="1" y="0" width="14" height="10" /></svg>{incomeLabel}</span>
      <span><svg viewBox="0 0 16 10" aria-hidden="true"><rect className="trend-cost-economical" x="0" y="0" width="4" height="10" /><rect className="trend-cost-moderate" x="6" y="0" width="4" height="10" /><rect className="trend-cost-expensive" x="12" y="0" width="4" height="10" /></svg>{expenseComparisonLabel}</span>
    </div>
    <div className="trend-bars trend-bars-cash-flow" role="group" aria-label={ariaLabel} tabIndex={0} onKeyDown={(event) => {
      if (event.target !== event.currentTarget || (event.key !== "Home" && event.key !== "End")) return;
      event.preventDefault();
      event.currentTarget.scrollLeft = event.key === "Home" ? 0 : event.currentTarget.scrollWidth;
    }}>
      {points.map(({ date, income, expenses }) => {
        const label = formatDate(date);
        const summary = `${label}: ${incomeLabel}: ${formatted(income)}; ${expensesLabel}: ${formatted(expenses)}`;
        return <div className="trend-column rental-cash-flow-column" key={date} role="img" aria-label={summary} title={summary}>
          <div className="rental-cash-flow-values">
            <span className="trend-value rental-cash-flow-value"><small>{incomeLabel}</small><span>{valueText(income)}</span></span>
            <span className="trend-value rental-cash-flow-value"><small>{expensesLabel}</small><span>{valueText(expenses)}</span></span>
          </div>
          <svg className="trend-track" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true">
            {GRID_POSITIONS.map((position) => <line key={position} className="rental-cash-flow-grid" x1="0" x2="40" y1={position} y2={position} />)}
            {([{ value: income, x: 3, className: "rental-income-fill", series: "income" }, { value: expenses, x: 23, className: isRecorded(expenses) ? `trend-cost-${relativeComparisonTone(expenses, expenseMinimum, expenseMaximum)}` : "", series: "expenses" }] as const).map(({ value, x, className, series }) => isRecorded(value)
              ? <rect key={series} data-series={series} className={`rental-cash-flow-fill ${className}`} width="14" rx="0" x={x} y={Math.min(zeroY, recordedY(value))} height={Math.abs(zeroY - recordedY(value))} /> : null)}
            <line className="rental-cash-flow-zero" x1="0" x2="40" y1={zeroY} y2={zeroY} />
          </svg>
          <small>{label}</small>
        </div>;
      })}
    </div>
  </div>;
}
