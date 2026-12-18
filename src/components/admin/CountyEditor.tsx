import { useEffect, useState, type FormEvent } from "react";
import type { County } from "../../app/types";
import { useUpdateCountyMutation } from "../../app/apiSlice";
import { formErrors } from "./formErrors";
export function CountyEditor({
  county,
  onDirty,
}: {
  county: County;
  onDirty: (dirty: boolean) => void;
}) {
  const [name, setName] = useState(county.name);
  const [savedName, setSavedName] = useState(county.name);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [update, { isLoading }] = useUpdateCountyMutation();
  const dirty = name !== savedName;
  useEffect(() => onDirty(dirty), [dirty, onDirty]);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isLoading || !dirty) return;
    if (!name.trim()) {
      setError("Numele este obligatoriu.");
      return;
    }
    setError("");
    setMessage("");
    try {
      await update({ id: county.id, name: name.trim() }).unwrap();
      setName(name.trim());
      setSavedName(name.trim());
      onDirty(false);
      setMessage("Județul a fost actualizat.");
    } catch (failure) {
      const result = formErrors(failure);
      setError(result.fields.name ?? result.message);
    }
  }
  return (
    <form className="admin-card" onSubmit={submit}>
      <h2>Datele județului</h2>
      <p className="admin-muted">
        Cod {county.code} · ID {county.id} · /{county.slug}
      </p>
      <label>
        Nume județ
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setMessage("");
          }}
          disabled={isLoading}
          aria-invalid={!!error}
        />
      </label>
      {error && (
        <p role="alert" className="admin-error">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      <button className="admin-primary" disabled={isLoading || !dirty}>
        {isLoading ? "Se salvează…" : "Salvează județul"}
      </button>
    </form>
  );
}
