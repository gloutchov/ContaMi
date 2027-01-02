import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RentalCashFlowBars, type RentalCashFlowPoint } from "../../src/renderer/components/RentalCashFlowBars";

afterEach(cleanup);

const sampleProps = {
  format: (value: number) => String(value), formatDate: (date: string) => date,
  ariaLabel: "Synthetic cash flow", incomeLabel: "Income", expensesLabel: "Expenses",
  expenseComparisonLabel: "Expenses (from lowest to highest)", unavailableLabel: "Unavailable",
};

function renderPoints(points: RentalCashFlowPoint[]) {
  return render(<RentalCashFlowBars {...sampleProps} points={points} />);
}

describe("compact rental cash flow bars", () => {
  it("keeps all dates, values, common scaling and independent expense colours", () => {
    const { container } = renderPoints([
      { date: "2024-12-31", income: 100, expenses: 10 },
      { date: "2025-12-31", income: 50, expenses: 25 },
      { date: "2026-03-04", income: 0, expenses: 50 },
      { date: "2026-03-05", income: 100, expenses: 50 },
    ]);
    const chart = screen.getByRole("group", { name: "Synthetic cash flow" });
    expect(chart).toHaveAttribute("tabindex", "0");
    const bars = [...container.querySelectorAll("rect[data-series]")];
    expect(bars.map((bar) => Number(bar.getAttribute("height")))).toEqual([100, 10, 50, 25, 0, 50, 100, 50]);
    expect(bars.every((bar) => bar.getAttribute("rx") === "0")).toBe(true);
    expect(bars.filter((bar) => bar.getAttribute("data-series") === "income").every((bar) => bar.classList.contains("rental-income-fill"))).toBe(true);
    expect(chart.querySelectorAll('rect[data-series="expenses"].trend-cost-economical')).toHaveLength(1);
    expect(chart.querySelectorAll('rect[data-series="expenses"].trend-cost-moderate')).toHaveLength(1);
    expect(chart.querySelectorAll('rect[data-series="expenses"].trend-cost-expensive')).toHaveLength(2);
    expect(within(chart).getAllByRole("img").map((image) => image.getAttribute("aria-label"))).toEqual([
      "2024-12-31: Income: 100; Expenses: 10", "2025-12-31: Income: 50; Expenses: 25",
      "2026-03-04: Income: 0; Expenses: 50", "2026-03-05: Income: 100; Expenses: 50",
    ]);
    expect(chart.querySelectorAll("[style]")).toHaveLength(0);
  });

  it("preserves negative values below a common zero and omits unavailable bars rather than inventing zeros", () => {
    const { container } = renderPoints([
      { date: "2024-12-31", income: 60, expenses: -20 },
      { date: "2025-12-31", income: null, expenses: 0 },
      { date: "2026-03-05", income: -40, expenses: null },
    ]);
    const bars = [...container.querySelectorAll("rect[data-series]")];
    expect(bars.map((bar) => Number(bar.getAttribute("height")))).toEqual([60, 20, 0, 40]);
    expect(bars.map((bar) => Number(bar.getAttribute("y")))).toEqual([0, 60, 60, 60]);
    expect([...container.querySelectorAll(".rental-cash-flow-zero")].map((line) => Number(line.getAttribute("y1")))).toEqual([60, 60, 60]);
    expect(screen.getByRole("img", { name: "2025-12-31: Income: Unavailable; Expenses: 0" })).toBeVisible();
    expect(screen.getByRole("img", { name: "2026-03-05: Income: -40; Expenses: Unavailable" })).toBeVisible();
    expect(screen.getAllByText("—")).toHaveLength(2);
  });

  it("draws explicit zero-only records with zero heights and uses a bottom baseline", () => {
    const { container } = renderPoints([{ date: "2025-12-31", income: 0, expenses: 0 }]);
    expect(container.querySelectorAll('rect[data-series][height="0"][y="100"]')).toHaveLength(2);
    expect(container.querySelector(".rental-cash-flow-zero")).toHaveAttribute("y1", "100");
    expect(screen.getByRole("img", { name: "2025-12-31: Income: 0; Expenses: 0" })).toBeVisible();
  });

  it("does not render a chart when no measurement is available", () => {
    const { rerender } = renderPoints([]);
    expect(screen.queryByRole("group")).toBeNull();
    rerender(<RentalCashFlowBars {...sampleProps} points={[{ date: "2026-01-01", income: null, expenses: null }]} />);
    expect(screen.queryByRole("group")).toBeNull();
  });
});
