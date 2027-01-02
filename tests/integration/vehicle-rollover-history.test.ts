import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { applyFinanceCommand, createEmptyFinanceData } from "../../src/domain/finance";
import type { Vehicle, VehicleAnnualSummary } from "../../src/domain/models";
import { createRolloverFinanceData } from "../../src/domain/rollover";
import { vehicleCostMetrics, vehicleHasFinancing } from "../../src/domain/vehicleCosts";
import { ExcelWorkbookRepository } from "../../src/infrastructure/spreadsheet/ExcelWorkbookRepository";
import { vehicleCostComparison, vehicleHistory, vehicleLifetimeSummary } from "../../src/renderer/utils/vehicleHistory";

function vehicle(name: string, fields: Partial<Vehicle> = {}): Vehicle {
  return { id: crypto.randomUUID(), name, manufacturer: "", model: "", fuelType: "petrol", active: false, notes: "", ...fields };
}

function history(vehicleId: string, year: number, fields: Partial<VehicleAnnualSummary> = {}): VehicleAnnualSummary {
  return { vehicleId, year, totalCosts: 0, fuelCosts: 0, installments: 0, taxes: 0, insurance: 0,
    tires: 0, maintenance: 0, repairs: 0, fuelLiters: 0, distanceKm: 0, ...fields };
}

describe("vehicle history in annual workbooks", () => {
  it("preserves retired vehicles, exact identity and cost metrics over two persisted rollovers", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "contami-vehicle-rollover-"));
    try {
      const source = path.join(directory, "synthetic-2026.xlsx");
      const target = path.join(directory, "synthetic-2027.xlsx");
      const later = path.join(directory, "synthetic-2028.xlsx");
      const repository = new ExcelWorkbookRepository();
      let data = createEmptyFinanceData(2026);
      const accountId = crypto.randomUUID();
      data.accounts.push({ id: accountId, name: "Synthetic balance", kind: "bank", currency: "EUR", openingBalance: 500,
        active: true, openedAt: "2020-01-01", notes: "" });
      const old = vehicle("Same car", { purchaseDate: "2020-01-01", disposalDate: "2026-03-01", purchasePrice: 12_000,
        purchasePaymentMode: "financed", purchaseDownPayment: 500.5, purchaseCostRecorded: 500.5, salePrice: 4_000 });
      const legacy = vehicle("Same car", { purchaseDate: "2016-01-01", disposalDate: "2024-12-31", purchasePrice: 10_000 });
      const active = vehicle("Current car", { active: true });
      const twinA = vehicle("Twin");
      const twinB = vehicle("Twin");
      const unknownDistance = vehicle("No mileage");
      const orphanId = crypto.randomUUID();
      data.vehicles.push(old, legacy, active, twinA, twinB, unknownDistance);
      data.vehicleAnnualSummaries.push(
        history(old.id, 2025, { totalCosts: 1_700.5, installments: 1_000, fuelCosts: 200, distanceKm: 1_000, closingOdometer: 10_000 }),
        history(legacy.id, 2024, { totalCosts: 12.34, insurance: 12.34, distanceKm: 100 }),
        history(active.id, 2026, { totalCosts: 100, insurance: 100, distanceKm: 100 }),
        history(twinA.id, 2024, { distanceKm: 200 }),
        history(twinB.id, 2025, { totalCosts: 37, taxes: 37, distanceKm: 100 }),
        history(unknownDistance.id, 2024, { totalCosts: 60, taxes: 60 }),
        history(orphanId, 2020, { totalCosts: 40, distanceKm: 10 }),
      );
      // This plan proves the legacy car was financed but has no paid installments.
      // The obsolete plan must not generate a current-year or later cash movement.
      data.recurringItems.push({ id: crypto.randomUUID(), name: "Legacy financing", kind: "installment", direction: "expense",
        amount: 100, frequency: "monthly", nextDueDate: "2026-12-15", remainingInstallments: 3, active: true,
        categoryId: data.categories[4].id, paymentMethodId: data.paymentMethods[0].id, accountId, vehicleId: legacy.id, notes: "" });
      data.vehicleEntries.push({ id: crypto.randomUUID(), vehicleId: old.id, date: "2026-02-01", kind: "fuel", description: "Fuel",
        amount: 62.34, distanceKm: 200, fuelLiters: 10, odometerKm: 10_200, notes: "" });
      const plannedEntryId = crypto.randomUUID();
      const plannedTransactionId = crypto.randomUUID();
      data.vehicleEntries.push({ id: plannedEntryId, vehicleId: old.id, date: "2026-02-15", kind: "installment",
        amount: 100, description: "Unpaid plan", transactionId: plannedTransactionId, notes: "" });
      data.transactions.push({ id: plannedTransactionId, date: "2026-02-15", kind: "expense", amount: 100, currency: "EUR",
        categoryId: data.categories[4].id, paymentMethodId: data.paymentMethods[0].id, accountId,
        vehicleId: old.id, vehicleEntryId: plannedEntryId, planned: true, description: "Unpaid plan", notes: "",
        createdAt: data.meta.createdAt, updatedAt: data.meta.updatedAt });
      // A late confirmed card debit remains valid even when it concerns a retired car.
      const futureId = crypto.randomUUID();
      data = applyFinanceCommand(data, { type: "addVehicleEntry", value: { id: futureId, vehicleId: old.id, date: "2027-01-15",
        kind: "tax", amount: 10.25, description: "Late debit", categoryId: data.categories[4].id,
        paymentMethodId: data.paymentMethods[0].id, accountId, notes: "" } });
      await repository.save(source, data);
      const originalSource = await readFile(source);
      const opened = await repository.load(source);
      const initialComparison = vehicleCostComparison(opened);
      const oldPoint = initialComparison.find((point) => point.vehicleId === old.id)!;
      expect(oldPoint.totalCosts).toBe(262.34);
      expect(oldPoint.costPerKm).toBeCloseTo(262.34 / 1_200, 8);
      expect(initialComparison.find((point) => point.vehicleId === twinA.id)?.costPerKm).toBe(0);
      expect(initialComparison.some((point) => point.vehicleId === unknownDistance.id || point.vehicleId === orphanId)).toBe(false);
      expect(new Set(initialComparison.map((point) => point.label)).size).toBe(initialComparison.length);
      expect(initialComparison.filter((point) => point.label.startsWith("Same car")).map((point) => point.label)).toEqual([
        "Same car · 2020-01-01", "Same car · 2016-01-01",
      ]);
      const legacyCost = vehicleCostMetrics(legacy, vehicleLifetimeSummary(opened, legacy.id), vehicleHasFinancing(opened, legacy.id));
      expect(legacyCost).toMatchObject({ paymentMode: "financed", incomplete: true, overallCosts: 12.34 });

      await repository.save(target, createRolloverFinanceData(opened, 2027));
      const next = await repository.load(target);
      expect(next.vehicles).toEqual(opened.vehicles.map((item) => item.id === legacy.id ? { ...item, purchasePaymentMode: "financed" } : item));
      expect(next.recurringItems).toEqual([]);
      expect(next.vehicleEntries).toEqual(opened.vehicleEntries.filter((entry) => entry.id === futureId));
      expect(next.transactions).toEqual(opened.transactions.filter((entry) => entry.date === "2027-01-15"));
      expect(next.accounts[0].openingBalance).toBe(500);
      expect(vehicleHistory(next, old.id).map((summary) => summary.year)).toEqual([2025, 2026, 2027]);
      expect(vehicleLifetimeSummary(next, old.id)).toMatchObject({ totalCosts: 1_773.09, installments: 1_000, distanceKm: 1_200 });
      expect(vehicleCostComparison(next).find((point) => point.vehicleId === old.id)?.totalCosts).toBe(272.59);
      expect(vehicleCostMetrics(next.vehicles.find((item) => item.id === legacy.id)!, vehicleLifetimeSummary(next, legacy.id),
        vehicleHasFinancing(next, legacy.id))).toEqual(legacyCost);
      expect(next.vehicleAnnualSummaries.filter((summary) => summary.vehicleId === legacy.id)).toEqual(
        opened.vehicleAnnualSummaries.filter((summary) => summary.vehicleId === legacy.id));
      expect(next.vehicleAnnualSummaries.filter((summary) => summary.vehicleId === active.id && summary.year === 2026)).toEqual(
        opened.vehicleAnnualSummaries.filter((summary) => summary.vehicleId === active.id && summary.year === 2026));

      const originalTarget = await readFile(target);
      await repository.save(later, createRolloverFinanceData(next, 2028));
      const final = await repository.load(later);
      expect(final.vehicles).toEqual(next.vehicles);
      expect(final.vehicleEntries).toEqual([]);
      expect(final.transactions).toEqual([]);
      expect(final.recurringItems).toEqual([]);
      expect(final.accounts[0].openingBalance).toBe(489.75);
      expect(vehicleHistory(final, old.id).map((summary) => summary.year)).toEqual([2025, 2026, 2027]);
      expect(vehicleHistory(final, legacy.id).map((summary) => summary.year)).toEqual([2024]);
      expect(vehicleCostComparison(final)).toEqual(vehicleCostComparison(next));
      expect(final.vehicleAnnualSummaries.find((summary) => summary.vehicleId === orphanId)).toEqual(
        opened.vehicleAnnualSummaries.find((summary) => summary.vehicleId === orphanId));
      expect(new Set(final.vehicleAnnualSummaries.map((summary) => `${summary.vehicleId}:${summary.year}`)).size).toBe(final.vehicleAnnualSummaries.length);
      expect(await readFile(source)).toEqual(originalSource);
      expect(await readFile(target)).toEqual(originalTarget);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
