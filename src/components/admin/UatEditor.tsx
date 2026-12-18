import { useEffect, useState, type FormEvent } from "react";
import type { UatDTO } from "../../app/types";
import { useUpdateUatMutation, type UatUpdate } from "../../app/apiSlice";
import { slotsStatuses } from "../../data/slotsStatus";
import { formErrors } from "./formErrors";
type Fields = {
  name: string;
  population: string;
  hallMail: string;
  petitionLink: string;
  slotsStatus: string;
};
const initial = (uat: UatDTO): Fields => ({
  name: uat.name,
  population: uat.population == null ? "" : String(uat.population),
  hallMail: uat.hallMail ?? "",
  petitionLink: uat.petitionLink ?? "",
  slotsStatus: String(uat.slotsStatus ?? 0),
});
export function UatEditor({
  uat,
  onDirty,
}: {
  uat: UatDTO;
  onDirty: (dirty: boolean) => void;
}) {
  const [fields, setFields] = useState(() => initial(uat));
  const [saved, setSaved] = useState(() => initial(uat));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [update, { isLoading }] = useUpdateUatMutation();
  const dirty = JSON.stringify(fields) !== JSON.stringify(saved);
  useEffect(() => onDirty(dirty), [dirty, onDirty]);
  function change(key: keyof Fields, value: string) {
    setFields((previous) => ({ ...previous, [key]: value }));
    setSuccess("");
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isLoading || !dirty) return;
    const problems: Record<string, string> = {};
    if (!fields.name.trim()) problems.name = "Numele este obligatoriu.";
    const population =
      fields.population.trim() === "" ? null : Number(fields.population);
    if (
      population !== null &&
      (!Number.isInteger(population) ||
        population < 0 ||
        population > 2147483647)
    )
      problems.population = "Introdu un număr întreg între 0 și 2.147.483.647.";
    if (
      fields.hallMail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.hallMail.trim())
    )
      problems.hallMail = "Adresa de email nu este validă.";
    if (fields.petitionLink.trim()) {
      try {
        if (
          !["http:", "https:"].includes(
            new URL(fields.petitionLink.trim()).protocol
          )
        )
          throw new Error();
      } catch {
        problems.petitionLink = "Introdu un link complet HTTP sau HTTPS.";
      }
    }
    if (!slotsStatuses.some((s) => s.value === Number(fields.slotsStatus)))
      problems.slotsStatus = "Selectează un status valid.";
    setErrors(problems);
    setMessage("");
    setSuccess("");
    if (Object.keys(problems).length) return;
    const values = {
      name: fields.name.trim(),
      population,
      hallMail: fields.hallMail.trim() || null,
      petitionLink: fields.petitionLink.trim() || null,
      slotsStatus: Number(fields.slotsStatus),
    };
    const changes: UatUpdate = {};
    for (const key of Object.keys(fields) as (keyof Fields)[]) {
      if (fields[key] !== saved[key])
        Object.assign(changes, { [key]: values[key] });
    }
    try {
      const result = await update({ id: uat.id, changes }).unwrap();
      const normalized = initial(result);
      setFields(normalized);
      setSaved(normalized);
      onDirty(false);
      setSuccess("UAT-ul a fost actualizat.");
    } catch (failure) {
      const result = formErrors(failure);
      setErrors(result.fields);
      setMessage(result.message);
    }
  }
  return (
    <form className="admin-card" onSubmit={submit} noValidate>
      <h2>Editare {uat.name}</h2>
      <p className="admin-muted">
        SIRUTA {uat.siruta} · ID {uat.id}
      </p>
      <div className="admin-fields">
        {(["name", "population", "hallMail", "petitionLink"] as const).map(
          (key) => (
            <label key={key} htmlFor={"uat-" + key}>
              {
                {
                  name: "Nume UAT",
                  population: "Populație",
                  hallMail: "Email primărie",
                  petitionLink: "Link petiție",
                }[key]
              }
              <input
                id={"uat-" + key}
                type={
                  key === "population"
                    ? "number"
                    : key === "hallMail"
                    ? "email"
                    : key === "petitionLink"
                    ? "url"
                    : "text"
                }
                min={key === "population" ? 0 : undefined}
                step={key === "population" ? 1 : undefined}
                value={fields[key]}
                onChange={(e) => change(key, e.target.value)}
                disabled={isLoading}
                aria-invalid={!!errors[key]}
                aria-describedby={errors[key] ? "error-" + key : undefined}
              />
              {errors[key] && (
                <span id={"error-" + key} className="admin-error">
                  {errors[key]}
                </span>
              )}
            </label>
          )
        )}
        <label htmlFor="uat-status">
          Status
          <select
            id="uat-status"
            value={fields.slotsStatus}
            onChange={(e) => change("slotsStatus", e.target.value)}
            disabled={isLoading}
            aria-invalid={!!errors.slotsStatus}
          >
            {!slotsStatuses.some(
              (s) => String(s.value) === fields.slotsStatus
            ) && (
              <option value={fields.slotsStatus}>
                Status necunoscut ({fields.slotsStatus})
              </option>
            )}
            {slotsStatuses.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
          {errors.slotsStatus && (
            <span className="admin-error">{errors.slotsStatus}</span>
          )}
        </label>
      </div>
      <p className="admin-muted">
        Câmpurile opționale golite vor fi salvate fără valoare. Scorul județului
        include numai UAT-uri cu cel puțin 15.000 de locuitori.
      </p>
      {message && (
        <p role="alert" className="admin-error">
          {message}
        </p>
      )}
      {success && <p role="status">{success}</p>}
      <button className="admin-primary" disabled={isLoading || !dirty}>
        {isLoading ? "Se salvează…" : "Salvează UAT-ul"}
      </button>
    </form>
  );
}
