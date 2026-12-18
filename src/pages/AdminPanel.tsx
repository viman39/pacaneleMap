import { useEffect, useState } from "react";
import { Link, useBlocker } from "react-router-dom";
import { apiSlice, useGetCountiesQuery } from "../app/apiSlice";
import { store } from "../app/store";
import { logout } from "../auth/session";
import { CountyEditor } from "../components/admin/CountyEditor";
import { UatList } from "../components/admin/UatList";
export const AdminPanel = () => {
  const { data: counties, isLoading, error, refetch } = useGetCountiesQuery();
  const [countyId, setCountyId] = useState<number>();
  const [countyDirty, setCountyDirty] = useState(false);
  const [uatDirty, setUatDirty] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const dirty = countyDirty || uatDirty;
  const blocker = useBlocker(dirty);
  const county = counties?.find((c) => c.id === countyId) ?? counties?.[0];
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function selectCounty(id: number) {
    if (id === county?.id) return;
    if (dirty && !window.confirm("Abandonezi modificările nesalvate?")) return;
    setCountyDirty(false);
    setUatDirty(false);
    setCountyId(id);
  }
  async function signOut() {
    if (
      dirty &&
      !window.confirm("Abandonezi modificările nesalvate și te deconectezi?")
    )
      return;
    setCountyDirty(false);
    setUatDirty(false);
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      setLogoutError(
        "Sesiunea locală a fost închisă, dar revocarea sesiunii nu a putut fi confirmată."
      );
    } finally {
      store.dispatch(apiSlice.util.resetApiState());
      setLoggingOut(false);
    }
  }
  return (
    <section className="admin-shell">
      <header className="admin-heading">
        <div>
          <p className="admin-eyebrow">ADMINISTRARE HARTĂ</p>
          <h1>Județe și localități</h1>
          <p>Actualizează informațiile afișate pe harta publică.</p>
        </div>
        <div className="admin-actions">
          <Link to="/">Vezi harta</Link>
          <button onClick={signOut} disabled={loggingOut}>
            {loggingOut ? "Se deconectează…" : "Deconectare"}
          </button>
        </div>
      </header>
      {logoutError && <p role="alert">{logoutError}</p>}
      {isLoading && <p role="status">Se încarcă județele…</p>}
      {error && (
        <p role="alert">
          Județele nu au putut fi încărcate.{" "}
          <button onClick={refetch}>Reîncearcă</button>
        </p>
      )}
      {counties?.length === 0 && (
        <p>Nu există județe disponibile pentru editare.</p>
      )}
      {county && (
        <>
          <section className="admin-card">
            <label>
              Județ
              <select
                value={county.id}
                onChange={(e) => selectCounty(Number(e.target.value))}
              >
                {counties?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </section>
          <CountyEditor
            key={county.id}
            county={county}
            onDirty={setCountyDirty}
          />
          <UatList key={county.id} countyId={county.id} onDirty={setUatDirty} />
        </>
      )}
      {blocker.state === "blocked" && (
        <div className="admin-modal">
          <div
            className="admin-card"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="unsaved-title"
          >
            <h2 id="unsaved-title">Ai modificări nesalvate</h2>
            <p>Vrei să le abandonezi și să părăsești pagina?</p>
            <div className="admin-actions">
              <button autoFocus onClick={() => blocker.reset()}>
                Continuă editarea
              </button>
              <button onClick={() => blocker.proceed()}>
                Abandonează modificările
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
