import { useCallback, useState } from "react";
import { useGetUatsByCountyQuery } from "../../app/apiSlice";
import { slotsStatuses } from "../../data/slotsStatus";
import { UatEditor } from "./UatEditor";
export function UatList({
  countyId,
  onDirty,
}: {
  countyId: number;
  onDirty: (dirty: boolean) => void;
}) {
  const {
    currentData: uats,
    isFetching,
    error,
    refetch,
  } = useGetUatsByCountyQuery({ countyId });
  const [search, setSearch] = useState("");
  const [requestedPage, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number>();
  const [dirty, setDirty] = useState(false);
  const selected = uats?.find((u) => u.id === selectedId);
  const matches = (uats ?? []).filter(
    (u) =>
      u.name.toLocaleLowerCase("ro").includes(search.toLocaleLowerCase("ro")) ||
      String(u.siruta).includes(search)
  );
  const totalPages = Math.max(1, Math.ceil(matches.length / 15));
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * 15;
  function select(id: number) {
    if (id === selectedId) return;
    if (
      dirty &&
      !window.confirm("Abandonezi modificările nesalvate ale UAT-ului?")
    )
      return;
    setDirty(false);
    onDirty(false);
    setSelectedId(id);
  }
  // Stable callback keeps form state independent of list refreshes.
  const reportDirty = useCallback(
    (value: boolean) => {
      setDirty(value);
      onDirty(value);
    },
    [onDirty]
  );
  return (
    <>
      <section className="admin-card">
        <h2>
          UAT-uri <span className="admin-muted">({uats?.length ?? 0})</span>
        </h2>
        <label>
          Caută după nume sau SIRUTA
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </label>
        {isFetching && <p role="status">Se încarcă datele…</p>}
        {error && (
          <p role="alert" className="admin-error">
            UAT-urile nu au putut fi încărcate.{" "}
            <button onClick={refetch}>Reîncearcă</button>
          </p>
        )}
        {!isFetching && !error && matches.length === 0 && (
          <p>Nu există UAT-uri care corespund căutării.</p>
        )}
        <div className="admin-table-scroll">
          <table>
            <thead>
              <tr>
                <th>UAT</th>
                <th>SIRUTA</th>
                <th>Populație</th>
                <th>Status</th>
                <th>Acțiune</th>
              </tr>
            </thead>
            <tbody>
              {matches.slice(start, start + 15).map((u) => (
                <tr key={u.id} aria-selected={selectedId === u.id}>
                  <td>{u.name}</td>
                  <td>{u.siruta}</td>
                  <td>
                    {u.population?.toLocaleString("ro-RO") ?? "Necunoscută"}
                  </td>
                  <td>
                    {slotsStatuses.find((s) => s.value === (u.slotsStatus ?? 0))
                      ?.label ?? "Necunoscut"}
                  </td>
                  <td>
                    <button
                      onClick={() => select(u.id)}
                      aria-label={"Editează " + u.name}
                    >
                      Editează
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="admin-actions">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Anterior
          </button>
          <span>
            Pagina {page} din {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            Următor
          </button>
        </div>
      </section>
      {selected && (
        <UatEditor key={selected.id} uat={selected} onDirty={reportDirty} />
      )}
    </>
  );
}
