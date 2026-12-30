interface PropertyReadingPeriod {
  id: string;
  propertyId: string;
  periodStart: string;
  periodEnd: string;
}

export function propertyReadingOverlaps(readings: readonly PropertyReadingPeriod[], candidate: PropertyReadingPeriod): boolean {
  return readings.some((reading) => reading.id !== candidate.id
    && reading.propertyId === candidate.propertyId
    && candidate.periodStart <= reading.periodEnd
    && candidate.periodEnd >= reading.periodStart);
}
