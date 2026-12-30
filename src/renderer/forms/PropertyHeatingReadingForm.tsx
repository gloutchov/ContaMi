import { useState, type FormEvent } from "react";
import type { FinanceCommand } from "../../domain/commands";
import { propertyHeatingReadingCommandSchema, type FinanceData, type PropertyHeatingReading } from "../../domain/models";
import { propertyReadingOverlaps } from "../../domain/propertyReadingPeriods";
import { Field, Modal } from "../components/Modal";
import { useI18n } from "../i18n/I18nContext";
import { todayIso } from "../utils/format";
import { saveAndClose } from "../utils/save";

export function PropertyHeatingReadingForm({ data, initialPropertyId, value, onClose, onSave, onSaved }: {
  data: FinanceData;
  initialPropertyId: string;
  value?: PropertyHeatingReading;
  onClose: () => void;
  onSave: (command: FinanceCommand) => Promise<void>;
  onSaved: (propertyId: string) => void;
}) {
  const { t } = useI18n();
  const residences = data.properties.filter((property) => property.usage === "residence"
    && (property.active || property.id === initialPropertyId || property.id === value?.propertyId));
  const [id] = useState(() => value?.id ?? crypto.randomUUID());
  const [propertyId, setPropertyId] = useState(value?.propertyId ?? initialPropertyId);
  const [measurementMode, setMeasurementMode] = useState(value ? value.measurementMode ?? "" : "period_consumption");
  const [periodStart, setPeriodStart] = useState(value?.periodStart ?? `${data.meta.activeYear}-01-01`);
  const [periodEnd, setPeriodEnd] = useState(value?.periodEnd ?? `${data.meta.activeYear}-12-31`);
  const [readingDate, setReadingDate] = useState(value ? value.readingDate ?? "" : todayIso());
  const [totalCost, setTotalCost] = useState(String(value?.totalCost ?? ""));
  const [splitCost, setSplitCost] = useState(value?.voluntaryCost !== undefined);
  const [voluntaryCost, setVoluntaryCost] = useState(String(value?.voluntaryCost ?? ""));
  const [involuntaryCost, setInvoluntaryCost] = useState(String(value?.involuntaryCost ?? ""));

  const sameYear = periodStart.slice(0, 4) === periodEnd.slice(0, 4);
  const orderedPeriod = periodStart <= periodEnd;
  const periodOverlap = Boolean(periodStart && periodEnd && sameYear && orderedPeriod)
    && propertyReadingOverlaps(data.propertyHeatingReadings, { id, propertyId, periodStart, periodEnd });
  const periodHint = !sameYear ? t("waterPeriodSameYear")
    : !orderedPeriod ? t("heatingPeriodOrder") : periodOverlap ? t("heatingPeriodOverlap") : undefined;
  const allCostsEntered = totalCost !== "" && (!splitCost || (voluntaryCost !== "" && involuntaryCost !== ""));
  const reading = propertyHeatingReadingCommandSchema.safeParse({
    id,
    propertyId,
    measurementMode,
    periodStart,
    periodEnd,
    readingDate,
    totalCost: Number(totalCost),
    voluntaryCost: splitCost ? Number(voluntaryCost) : undefined,
    involuntaryCost: splitCost ? Number(involuntaryCost) : undefined,
  });
  const splitMismatch = splitCost && allCostsEntered && !reading.success
    && reading.error.issues.some((issue) => issue.code === "custom" && issue.params?.splitMismatch === true);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reading.success || !allCostsEntered || periodOverlap) return;
    await saveAndClose(onSave, {
      type: value ? "updatePropertyHeatingReading" : "addPropertyHeatingReading",
      value: reading.data,
    }, () => onSaved(propertyId));
  };

  return <Modal title={t(value ? "editHeatingReading" : "heatingReading")} onClose={onClose} onSubmit={submit}
    submitDisabled={!reading.success || !allCostsEntered || periodOverlap}>
    <p className="modal-intro">{t("heatingReadingHelp")}</p>
    <Field label={t("property")}>
      <select required value={propertyId} onChange={(event) => setPropertyId(event.target.value)}>
        {residences.map((property) => <option key={property.id} value={property.id}>{property.name}</option>)}
      </select>
    </Field>
    <Field label={t("waterMeasurementMode")}>
      <select required value={measurementMode} onChange={(event) => setMeasurementMode(event.target.value)}>
        <option value="" disabled>—</option>
        <option value="period_consumption">{t("waterPeriodConsumption")}</option>
        <option value="meter_reading">{t("waterMeterReading")}</option>
      </select>
    </Field>
    <Field label={t("waterReadingPeriodStart")}>
      <input required type="date" value={periodStart} onChange={(event) => setPeriodStart(event.target.value)} />
    </Field>
    <Field label={t("waterReadingPeriodEnd")} hint={periodHint}>
      <input required type="date" min={periodStart} value={periodEnd} aria-invalid={Boolean(periodHint)}
        onChange={(event) => setPeriodEnd(event.target.value)} />
    </Field>
    <Field label={t("waterReadingDate")}>
      <input required type="date" value={readingDate} onChange={(event) => setReadingDate(event.target.value)} />
    </Field>
    <Field label={t("heatingTotalCost")}>
      <input required type="number" min="0" max="1000000000000" step="0.01" value={totalCost}
        onChange={(event) => setTotalCost(event.target.value)} />
    </Field>
    <label className="field wide">
      <span className="check-field">
        <input type="checkbox" checked={splitCost} onChange={(event) => setSplitCost(event.target.checked)} />
        {t("splitHeatingCost")}
      </span>
    </label>
    {splitCost && <>
      <Field label={t("heatingInvoluntaryCost")}>
        <input required type="number" min="0" max="1000000000000" step="0.01" value={involuntaryCost}
          onChange={(event) => setInvoluntaryCost(event.target.value)} />
      </Field>
      <Field label={t("heatingVoluntaryCost")} hint={splitMismatch ? t("heatingSplitMismatch") : undefined}>
        <input required type="number" min="0" max="1000000000000" step="0.01" value={voluntaryCost}
          aria-invalid={splitMismatch} onChange={(event) => setVoluntaryCost(event.target.value)} />
      </Field>
    </>}
  </Modal>;
}
