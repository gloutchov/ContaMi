import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createEmptyFinanceData } from "../../src/domain/finance";
import { I18nProvider } from "../../src/renderer/i18n/I18nContext";
import { TransactionsView } from "../../src/renderer/views/TransactionsView";
import { translations } from "../../src/renderer/i18n/translations";

afterEach(cleanup);

describe("year-boundary Transactions view", () => {
  it.each(["it", "en"] as const)("shows and filters January next year without contaminating current-year totals (%s)", (language) => {
    const data = createEmptyFinanceData(2026);
    const accountId = crypto.randomUUID();
    data.accounts.push({
      id: accountId, name: "Synthetic bank", kind: "bank", currency: "EUR", openingBalance: 1_000,
      active: true, openedAt: "2026-01-01", notes: "",
    });
    const t = translations[language];
    for (const [date, amount, description] of [
      ["2026-12-10", 50, "December synthetic"],
      ["2027-01-15", 120, "January debit synthetic"],
      ["2027-01-15", 80, "January debit second"],
      ["2028-02-01", 25, "Later legacy posting"],
    ] as const) {
      data.transactions.push({
        id: crypto.randomUUID(), date, amount, description, kind: "expense", currency: "EUR",
        categoryId: data.categories[2].id, paymentMethodId: data.paymentMethods[1].id, accountId,
        notes: "", createdAt: "2026-12-29T00:00:00.000Z", updatedAt: "2026-12-29T00:00:00.000Z",
      });
    }
    render(<I18nProvider language={language}><TransactionsView data={data} onSave={vi.fn()} /></I18nProvider>);
    const balance = screen.getByText(t.filteredAccountBalance).closest("article")!;
    expect(balance).toHaveTextContent(/950[.,]00/);
    const expense = screen.getByText(t.filteredAccountOutflows).closest("article")!;
    expect(expense).toHaveTextContent(/50[.,]00/);
    const month = screen.getByRole("combobox", { name: t.month });
    const january = within(month).getByRole("option", { name: language === "it" ? "gennaio 2027" : "January 2027" });
    expect(january).toHaveValue("2027-01");
    expect(screen.getAllByText(t.futurePostingBadge)).toHaveLength(3);
    expect(screen.getByText("January debit synthetic")).toBeInTheDocument();
    fireEvent.change(month, { target: { value: "2027-01" } });
    expect(screen.queryByText("December synthetic")).not.toBeInTheDocument();
    expect(screen.queryByText("Later legacy posting")).not.toBeInTheDocument();
    expect(screen.getByText("January debit synthetic")).toBeInTheDocument();
    expect(expense).toHaveTextContent(/200[.,]00/);
    expect(balance).toHaveTextContent(/200[.,]00/);
    expect(balance).toHaveTextContent(t.openingBalanceExcluded);
    expect(within(screen.getByLabelText(t.totalsToday)).getByRole("group", { name: t.account })).not.toHaveTextContent(/200[.,]00/);
    fireEvent.click(screen.getByRole("button", { name: t.resetFilters }));
    expect(balance).toHaveTextContent(/950[.,]00/);
    expect(screen.getByText("December synthetic")).toBeInTheDocument();
  });

  it("offers January even when no later postings have been added", () => {
    const data = createEmptyFinanceData(2026);
    render(<I18nProvider language="it"><TransactionsView data={data} onSave={vi.fn()} /></I18nProvider>);
    expect(within(screen.getByRole("combobox", { name: "Mese" })).getByRole("option", { name: "gennaio 2027" })).toHaveValue("2027-01");
  });
});
