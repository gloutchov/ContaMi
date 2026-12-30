import { useState, type FormEvent } from "react";
import type { FinanceCommand } from "../../domain/commands";
import { propertyHeatingReadingSchema, type FinanceData, type PropertyHeatingReading } from "../../domain/models";
import { heatingReadingForYear } from "../../domain/propertyHeating";
import { Field, Modal } from "../components/Modal";
import { useI18n } from "../i18n/I18nContext";
import { saveAndClose } from "../utils/save";

export function PropertyHeatingReadingForm({ data, propertyId, value, onClose, onSave }: {
  data: FinanceData;
  propertyId: string;
  value?: PropertyHeatingReading;
  onClose: () => void;
  onSave: (command: FinanceCommand) => Promise<void>;
}) {
  const { t } = useI18n();
  const [id] = useState(() => value?.id ?? crypto.randomUUID());
  const [year, setYear] = useState(String(value?.year ?? data.meta.activeYear));
  const [totalCost, setTotalCost] = useState(String(value?.totalCost ?? ""));
  const [splitCost, setSplitCost] = useState(value?.voluntaryCost !== undefined);
  const [voluntaryCost, setVoluntaryCost] = useState(String(value?.voluntaryCost ?? ""));
  const [involuntaryCost, setInvoluntaryCost] = useState(String(value?.involuntaryCost ?? ""));

  const existing = heatingReadingForYear(data, propertyId, Number(year));
  const duplicateYear = existing !== undefined && existing.id !== id;
  const allCostsEntered = totalCost !== "" && (!splitCost || (voluntaryCost !== "" && involuntaryCost !== ""));
  const reading = propertyHeatingReadingSchema.safeParse({
    id,
    propertyId,
    year: Number(year),
    totalCost: Number(totalCost),
    voluntaryCost: splitCost ? Number(voluntaryCost) : undefined,
    involuntaryCost: splitCost ? Number(involuntaryCost) : undefined,
  });
  const splitMismatch = splitCost && allCostsEntered && !reading.success
    && reading.error.issues.some((issue) => issue.code === "custom" && issue.params?.splitMismatch === true);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reading.success || !allCostsEntered || duplicateYear) return;
    await saveAndClose(onSave, {
      type: value ? "updatePropertyHeatingReading" : "addPropertyHeatingReading",
      value: reading.data,
    }, onClose);
  };

  return <Modal title={t(value ? "editHeatingReading" : "heatingReading")} onClose={onClose} onSubmit={submit}
    submitDisabled={!reading.success || !allCostsEntered || duplicateYear}>
    <p className="modal-intro">{t("heatingReadingHelp")}</p>
    <Field label={t("heatingReadingYear")} hint={duplicateYear ? t("heatingYearExists") : undefined}>
      <input required type="number" min="1900" max="9999" step="1" value={year} aria-invalid={duplicateYear}
        onChange={(event) => setYear(event.target.value)} />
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
      <Field label={t("heatingVoluntaryCost")}>
        <input required type="number" min="0" max="1000000000000" step="0.01" value={voluntaryCost}
          onChange={(event) => setVoluntaryCost(event.target.value)} />
      </Field>
      <Field label={t("heatingInvoluntaryCost")} hint={splitMismatch ? t("heatingSplitMismatch") : undefined}>
        <input required type="number" min="0" max="1000000000000" step="0.01" value={involuntaryCost}
          aria-invalid={splitMismatch} onChange={(event) => setInvoluntaryCost(event.target.value)} />
      </Field>
    </>}
  </Modal>;
}
