import { relativeComparisonTone } from "../utils/comparisonCharts";

export type TrendPoint = { value: number; id?: string } & ({ label: string; year?: never } | { year: number; label?: never });

// All compact single-series charts compare relative magnitude, not performance against a budget.
// Zero-only confirmed readings can explicitly be shown; legacy aggregate charts retain their empty state.
export function TrendBars({ points, format, showZeroOnly = false }: { points: TrendPoint[]; format: (value: number) => string; showZeroOnly?: boolean }) {
  const maximum = Math.max(0, ...points.map((point) => point.value));
  const minimum = Math.min(...points.map((point) => point.value));
  if (!points.length || (maximum === 0 && !showZeroOnly)) return null;
  const accessibleLabel = points.map((point) => {
    const label = "label" in point ? point.label : point.year;
    return `${label}: ${format(point.value)}`;
  }).join("; ");
  return <div className="trend-bars trend-bars-cost-comparison" role="img" aria-label={accessibleLabel}>
    {points.map((point) => {
      const label = "label" in point ? point.label : point.year;
      const height = maximum === 0 ? 0 : point.value / maximum * 100;
      const costTone = relativeComparisonTone(point.value, minimum, maximum);
      return <div className="trend-column" key={point.id ?? label} title={`${label}: ${format(point.value)}`}>
        <span className="trend-value">{format(point.value)}</span>
        <svg className="trend-track" key={`${label}-${point.value}`} viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true">
          <rect className={`trend-fill trend-cost-${costTone}`} height={height} rx={0} width="14" x="3" y={100 - height} />
        </svg>
        <small>{label}</small>
      </div>;
    })}
  </div>;
}
