import type { FinanceData, PropertyHeatingReading } from "./models";

export function heatingReadingsForProperty(data: FinanceData, propertyId: string) {
  return data.propertyHeatingReadings.filter((reading) => reading.propertyId === propertyId)
    .sort((left, right) => right.periodEnd.localeCompare(left.periodEnd));
}

export function heatingCostsByYear(readings: readonly PropertyHeatingReading[]) {
  const costs = new Map<number, number>();
  for (const reading of readings) {
    const year = Number(reading.periodEnd.slice(0, 4));
    costs.set(year, (costs.get(year) ?? 0) + Math.round(reading.totalCost * 100));
  }
  return [...costs].map(([year, cents]) => ({ year, value: cents / 100 })).sort((left, right) => left.year - right.year);
}
