import React, { useEffect, useMemo, useRef, useState } from "react";
import { listDutyEntries, startDutyEntry, endDutyEntry, clearDutyEntries, type DutyEntry } from "../../api/duty";

const formatDateTime = (iso: string) => new Date(iso).toLocaleString();
const formatDuration = (secs: number) => {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
};

export const DutyPage: React.FC = () => {
  const [entries, setEntries] = useState<DutyEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [dn, setDn] = useState("");
  const [password, setPassword] = useState("");
  const [clearing, setClearing] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const activeEntries = useMemo(() => entries.filter(e => !e.end), [entries]);
  const finishedEntries = useMemo(() => entries.filter(e => e.end), [entries]);

  const refresh = async () => {
    setLoading(true);
    try { setEntries(await listDutyEntries()); } finally { setLoading(false); }
  };

  useEffect(() => { refresh(); }, []);

  // Force re-render each second for live elapsed times
  useEffect(() => {
    if (activeEntries.length === 0) return;
    intervalRef.current = window.setInterval(() => { setEntries(e => [...e]); }, 1000) as any;
    return () => { if (intervalRef.current) window.clearInterval(intervalRef.current); };
  }, [activeEntries.length]);

  const handleStart = async () => {
    const dnClean = dn.trim();
    if (!dnClean) return;
    const newEntry = await startDutyEntry(dnClean);
    setEntries(prev => [newEntry, ...prev]);
    setDn("");
  };

  const handleEnd = async (id: number) => {
    const updated = await endDutyEntry(id);
    setEntries(prev => prev.map(e => e.id === id ? updated : e));
  };

  const handleClear = async () => {
    if (!password.trim()) return;
    if (!window.confirm("Wirklich alle Zeiten löschen?")) return;
    setClearing(true);
    try {
      await clearDutyEntries(password.trim());
      setEntries([]);
      setPassword("");
    } finally { setClearing(false); }
  };

  return (
    <div className="duty-page">
      <header className="card-panel" style={{ marginBottom: "1rem" }}>
        <h2>Dienstzeiten</h2>
        <p>Alle Ein- & Ausstempelungen mit genauer Start/Endzeit.</p>
      </header>
      <div className="card-panel" style={{ marginBottom: "1rem" }}>
        <h3 style={{ marginTop: 0 }}>Neue Stempelung</h3>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
            <label htmlFor="dn" className="duty-stamp__label">Dienstnummer</label>
            <input id="dn" value={dn} maxLength={32} placeholder="1234-AB" onChange={e => setDn(e.target.value.replace(/[^0-9A-Za-z-]/g, ""))} className="duty-stamp__input" />
          </div>
          <button type="button" className="duty-stamp__primary" disabled={!dn.trim()} onClick={handleStart}>Start</button>
          <button type="button" className="ghost duty-stamp__secondary" onClick={refresh} disabled={loading}>Refresh</button>
        </div>
      </div>
      <div className="card-panel" style={{ marginBottom: "1rem" }}>
        <h3 style={{ marginTop: 0 }}>Aktiv</h3>
        {activeEntries.length === 0 && <p className="text-dim">Keine laufenden Stempelungen.</p>}
        <ul className="plain-list" style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          {activeEntries.map(e => {
            const elapsedSecs = Math.max(0, Math.round((Date.now() - new Date(e.start).getTime()) / 1000));
            return (
              <li key={e.id} className="duty-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }}>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <strong>{e.dn}</strong>
                  <span style={{ fontSize: "0.75rem" }}>Start: {formatDateTime(e.start)} · Läuft: {formatDuration(elapsedSecs)}</span>
                </div>
                <button type="button" className="ghost duty-stamp__secondary" onClick={() => handleEnd(e.id)}>Beenden</button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="card-panel" style={{ marginBottom: "1rem" }}>
        <h3 style={{ marginTop: 0 }}>Abgeschlossen</h3>
        {finishedEntries.length === 0 && <p className="text-dim">Noch keine abgeschlossenen Stempelungen.</p>}
        <table className="unit-table" style={{ width: "100%", fontSize: "0.75rem" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left" }}>#</th>
              <th style={{ textAlign: "left" }}>Dienstnummer</th>
              <th style={{ textAlign: "left" }}>Start</th>
              <th style={{ textAlign: "left" }}>Ende</th>
              <th style={{ textAlign: "left" }}>Dauer</th>
            </tr>
          </thead>
          <tbody>
            {finishedEntries.map((e, idx) => (
              <tr key={e.id}>
                <td>{idx + 1}</td>
                <td>{e.dn}</td>
                <td>{formatDateTime(e.start)}</td>
                <td>{e.end ? formatDateTime(e.end) : "-"}</td>
                <td>{e.durationSeconds != null ? formatDuration(e.durationSeconds) : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card-panel">
        <h3 style={{ marginTop: 0 }}>Verlauf löschen</h3>
        <p className="text-dim" style={{ fontSize: "0.7rem" }}>Zum Löschen aller Einträge Passwort eingeben.</p>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "flex-end" }}>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Passwort"
              className="duty-stamp__input"
              style={{ maxWidth: "220px" }}
            />
            <button type="button" className="ghost duty-stamp__secondary" disabled={!password.trim() || clearing} onClick={handleClear}>Alles löschen</button>
        </div>
      </div>
    </div>
  );
};

export default DutyPage;