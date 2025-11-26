import React, { useEffect, useRef, useState } from "react";
import { useDutyStore } from "../store/dutyStore";

export const DutyStamp: React.FC = () => {
  const { activeEntry, loading, error, clockIn, clockOut, hydrate } = useDutyStore();
  const [draftDn, setDraftDn] = useState("");
  const [showModal, setShowModal] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => { hydrate(); }, [hydrate]);
  useEffect(() => {
    if (showModal && !activeEntry && inputRef.current) inputRef.current.focus();
  }, [showModal, activeEntry]);

  const handleClockIn = async () => {
    const dnClean = draftDn.trim();
    if (!dnClean) return;
    await clockIn(dnClean);
    if (useDutyStore.getState().activeEntry) {
      setShowModal(false);
      setDraftDn("");
    }
  };
  const handleClockOut = async () => {
    await clockOut();
    setDraftDn("");
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && showModal && !activeEntry) {
      e.preventDefault();
      void handleClockIn();
    }
    if (e.key === "Escape") {
      e.preventDefault();
      if (showModal) setShowModal(false);
    }
  };

  return (
    <div className={`duty-stamp${(activeEntry) ? " duty-stamp--active" : ""}`}>
      <div className="duty-stamp__trigger">
        <button
          type="button"
          className="ghost duty-stamp__toggle"
          onClick={() => (activeEntry ? void handleClockOut() : setShowModal(true))}
          disabled={loading}
        >
          {activeEntry ? `Ausstempeln (DN ${activeEntry.dn})` : "Ein-/Ausstempeln"}
        </button>
      </div>
      {error && <p className="text-error" style={{ fontSize: "0.7rem", margin: "0.4rem 0" }}>{error}</p>}
      {showModal && !activeEntry && (
        <div className="duty-stamp__inline" role="dialog" aria-label="Einstempeln">
          <h3 className="duty-stamp__inline-title">Ein&ndash;stempeln</h3>
          <label htmlFor="dienstnummer" className="duty-stamp__label">Dienstnummer</label>
          <input
            id="dienstnummer"
            ref={inputRef}
            className="duty-stamp__input"
            placeholder="1234-AB"
            maxLength={24}
            value={draftDn}
            onChange={(e) => setDraftDn(e.target.value.replace(/[^0-9A-Za-z-]/g, ""))}
            onKeyDown={handleKey}
          />
          <div className="duty-stamp__inline-actions">
            <button type="button" onClick={() => setShowModal(false)} className="ghost duty-stamp__secondary">Abbrechen</button>
            <button type="button" className="duty-stamp__primary" onClick={() => void handleClockIn()} disabled={!draftDn.trim() || loading}>{loading ? "..." : "Einstempeln"}</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DutyStamp;
