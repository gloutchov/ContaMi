import { Pencil, Trash2 } from "lucide-react";
import type { PropertyHeatingReading } from "../../domain/models";
import { useI18n } from "../i18n/I18nContext";
import { formatCurrency } from "../utils/format";

export function PropertyHeatingHistory({ readings, onEdit, onDelete }: {
  readings: PropertyHeatingReading[];
  onEdit: (reading: PropertyHeatingReading) => void;
  onDelete: (id: string) => void;
}) {
  const { language, t } = useI18n();
  const cost = (value: number | undefined) => value === undefined ? "—" : formatCurrency(value, language);

  return <section className="detail-history-section" aria-label={t("heatingReadingHistory")}>
    <h3>{t("heatingReadingHistory")}</h3>
    {readings.length ? <div className="detail-table"><table className="data-table">
      <thead><tr><th>{t("year")}</th><th>{t("heatingTotalCost")}</th><th>{t("heatingVoluntaryCost")}</th><th>{t("heatingInvoluntaryCost")}</th><th /></tr></thead>
      <tbody>{readings.map((reading) => <tr key={reading.id}>
        <td>{reading.year}</td><td>{cost(reading.totalCost)}</td><td>{cost(reading.voluntaryCost)}</td><td>{cost(reading.involuntaryCost)}</td>
        <td><div className="row-actions">
          <button className="icon-button" aria-label={t("edit")} onClick={() => onEdit(reading)}><Pencil size={14} /></button>
          <button className="icon-button danger" aria-label={t("delete")} onClick={() => onDelete(reading.id)}><Trash2 size={14} /></button>
        </div></td>
      </tr>)}</tbody>
    </table></div> : <p className="empty-inline">{t("noHeatingReadings")}</p>}
  </section>;
}
