/** Relative magnitude within a single non-negative series, not a budget/performance judgement. */
export function relativeComparisonTone(value: number, minimum: number, maximum: number): "economical" | "moderate" | "expensive" {
  return value === minimum ? "economical" : value === maximum ? "expensive" : "moderate";
}
