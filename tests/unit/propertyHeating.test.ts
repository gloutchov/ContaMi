import { describe, expect, it } from "vitest";
import { applyFinanceCommand, computeDashboard, createEmptyFinanceData } from "../../src/domain/finance";
import { financeDataSchema, propertyHeatingReadingCommandSchema } from "../../src/domain/models";
import { heatingCostsByYear } from "../../src/domain/propertyHeating";
import { createPropertyReport } from "../../src/domain/propertyReport";
import { createRolloverFinanceData } from "../../src/domain/rollover";
import { buildPropertyReportHtml } from "../../src/infrastructure/pdf/PropertyReportDocument";

function fixture() {
  const data = createEmptyFinanceData(2026);
  const property = {
    id: crypto.randomUUID(), name: "Synthetic residence", kind: "apartment", usage: "residence",
    ownershipShare: 1, purchasePrice: 200_000, active: true, notes: "",
  } as const;
  data.properties.push(property);
  const reading = {
    id: crypto.randomUUID(), propertyId: property.id, periodStart: "2026-01-01", periodEnd: "2026-06-30",
    readingDate: "2026-08-15", measurementMode: "period_consumption" as const, totalCost: 490.3,
  };
  return { data, property, reading };
}

describe("condominium heating readings", () => {
  it("keeps creation, editing and deletion out of financial totals", () => {
    const { data, property, reading } = fixture();
    data.propertyEntries.push({
      id: crypto.randomUUID(), propertyId: property.id, date: "2026-03-01", kind: "expense",
      category: "Condominio", description: "Synthetic condominium charge", amount: 800, notes: "",
      categoryId: data.categories[3].id, paymentMethodId: data.paymentMethods[0].id,
    });
    const before = computeDashboard(data);
    const withTotal = applyFinanceCommand(data, { type: "addPropertyHeatingReading", value: reading });
    const split = { ...reading, voluntaryCost: 0, involuntaryCost: 490.3 };
    const withSplit = applyFinanceCommand(withTotal, { type: "updatePropertyHeatingReading", value: split });

    expect(withSplit.propertyHeatingReadings).toEqual([split]);
    expect(withSplit.transactions).toEqual(data.transactions);
    expect(withSplit.propertyEntries).toEqual(data.propertyEntries);
    expect(withSplit.sharedExpenses).toEqual(data.sharedExpenses);
    expect(computeDashboard(withSplit)).toEqual(before);
    const deleted = applyFinanceCommand(withSplit, { type: "deleteEntity", entity: "propertyHeatingReading", id: reading.id });
    expect(deleted.propertyHeatingReadings).toEqual([]);
    expect(computeDashboard(deleted)).toEqual(before);
  });

  it("validates dates and shares and rejects overlapping periods and non-residences", () => {
    const { data, property, reading } = fixture();
    const schema = propertyHeatingReadingCommandSchema;
    expect(schema.safeParse({ ...reading, totalCost: 0.3, voluntaryCost: 0.1, involuntaryCost: 0.2 }).success).toBe(true);
    expect(schema.safeParse({ ...reading, voluntaryCost: 200 }).success).toBe(false);
    expect(schema.safeParse({ ...reading, voluntaryCost: 200, involuntaryCost: 290.29 }).success).toBe(false);
    expect(schema.safeParse({ ...reading, totalCost: 0.001 }).success).toBe(false);
    expect(schema.safeParse({ ...reading, totalCost: -1 }).success).toBe(false);
    expect(schema.safeParse({ ...reading, readingDate: "2026-02-29" }).success).toBe(false);
    expect(schema.safeParse({ ...reading, periodStart: "2026-08-01" }).success).toBe(false);
    expect(schema.safeParse({ ...reading, periodEnd: "2027-01-01" }).success).toBe(false);
    expect(schema.safeParse({ ...reading, readingDate: undefined, measurementMode: undefined }).success).toBe(false);

    const withReading = applyFinanceCommand(data, { type: "addPropertyHeatingReading", value: reading });
    const duplicate = { ...reading, id: crypto.randomUUID(), periodStart: "2026-06-30", periodEnd: "2026-07-31" };
    expect(() => applyFinanceCommand(withReading, { type: "addPropertyHeatingReading", value: duplicate })).toThrow("PROPERTY_HEATING_PERIOD_OVERLAP");
    expect(financeDataSchema.safeParse({ ...withReading, propertyHeatingReadings: [reading, duplicate] }).success).toBe(false);
    const nonOverlapping = { ...duplicate, periodStart: "2026-07-01" };
    const withTwoPeriods = applyFinanceCommand(withReading, { type: "addPropertyHeatingReading", value: nonOverlapping });
    expect(heatingCostsByYear(withTwoPeriods.propertyHeatingReadings)).toEqual([{ year: 2026, value: 980.6 }]);
    expect(() => applyFinanceCommand(withReading, { type: "updateProperty", value: { ...property, usage: "rental" } })).toThrow("PROPERTY_HEATING_READING_IN_USE");
    const rental = applyFinanceCommand(data, { type: "updateProperty", value: { ...property, usage: "rental" } });
    expect(() => applyFinanceCommand(rental, { type: "addPropertyHeatingReading", value: reading })).toThrow("PROPERTY_NOT_RESIDENCE");
    const removed = applyFinanceCommand(withReading, { type: "deleteEntity", entity: "property", id: property.id });
    expect(removed.propertyHeatingReadings).toEqual([]);
  });

  it("carries readings forward once and shows year-specific figures in the report", () => {
    const { data, reading, property } = fixture();
    const withReading = applyFinanceCommand(data, { type: "addPropertyHeatingReading", value: reading });
    const next = createRolloverFinanceData(withReading);
    const currentReading = {
      ...reading, id: crypto.randomUUID(), periodStart: "2027-01-01", periodEnd: "2027-06-30",
      readingDate: "2027-08-15", voluntaryCost: 300, involuntaryCost: 190.3,
    };
    const withBothReadings = applyFinanceCommand(next, { type: "addPropertyHeatingReading", value: currentReading });
    expect(createRolloverFinanceData(withBothReadings).propertyHeatingReadings).toEqual([reading, currentReading]);
    const report = createPropertyReport(withBothReadings, property.id, "current-year", ["Owner", "Co-owner"], "2027-12-31");
    expect(report.heatingReadings).toEqual([currentReading]);
    expect(report.actualExpenses).toBe(0);
    expect(buildPropertyReportHtml(report, "it")).toContain("Quota involontaria");
    expect(buildPropertyReportHtml(report, "en")).toContain("Voluntary share");
    const history = createPropertyReport(withBothReadings, property.id, "lifetime", ["Owner", "Co-owner"], "2027-12-31");
    expect(history.heatingReadings).toEqual([currentReading, reading]);
  });
});
