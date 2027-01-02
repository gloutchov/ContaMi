import { RotateCcw, Search } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "../i18n/I18nContext";
import { detailEntryMonths, formatDetailMonth } from "../utils/detailFilters";

export function EntryFilters({
  activeYear,
  search,
  month,
  onSearchChange,
  onMonthChange,
  summary,
  historyScope,
  onHistoryScopeChange,
  additionalMonths,
}: {
  activeYear: number;
  search: string;
  month: string;
  onSearchChange: (value: string) => void;
  onMonthChange: (value: string) => void;
  summary?: ReactNode;
  historyScope?: "all" | "current" | "past";
  onHistoryScopeChange?: (scope: "all" | "current" | "past") => void;
  additionalMonths?: readonly string[];
}) {
  const { t, language } = useI18n();
  const months = [...new Set([...(historyScope === "past" ? [] : detailEntryMonths(activeYear)), ...(additionalMonths ?? [])])].sort();
  const hasFilters = Boolean(search || month || (historyScope && historyScope !== "all"));

  return <section className="detail-filters entry-filters" aria-label={t("filters")}>
    <label className="search-field">
      <Search size={16}/>
      <input
        aria-label={t("searchByDescription")}
        placeholder={t("searchByDescription")}
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />
    </label>
    {onHistoryScopeChange && <select aria-label={t("investmentHistoryScope")} value={historyScope} onChange={(event) => {
      onHistoryScopeChange(event.target.value as "all" | "current" | "past");
      onMonthChange("");
    }}><option value="all">{t("investmentHistoryAll")}</option><option value="current">{t("investmentHistoryCurrent")}</option><option value="past">{t("investmentHistoryPast")}</option></select>}
    <select aria-label={t("month")} value={month} onChange={(event) => onMonthChange(event.target.value)}>
      <option value="">{t("allMonths")}</option>
      {months.map((item) => <option key={item} value={item}>{formatDetailMonth(item, language)}</option>)}
    </select>
    <button
      type="button"
      className="secondary-button filter-reset-button"
      disabled={!hasFilters}
      onClick={() => {
        onSearchChange("");
        onMonthChange("");
        onHistoryScopeChange?.("all");
      }}
    >
      <RotateCcw size={15}/>
      {t("resetFilters")}
    </button>
    {summary && <div className="filtered-entry-totals">{summary}</div>}
  </section>;
}
