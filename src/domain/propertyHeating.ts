import type { FinanceData } from "./models";

export function heatingReadingsForProperty(data: FinanceData, propertyId: string) {
  return data.propertyHeatingReadings.filter((reading) => reading.propertyId === propertyId)
    .sort((left, right) => right.year - left.year);
}

export function heatingReadingForYear(data: FinanceData, propertyId: string, year: number) {
  return data.propertyHeatingReadings.find((reading) => reading.propertyId === propertyId && reading.year === year);
}
