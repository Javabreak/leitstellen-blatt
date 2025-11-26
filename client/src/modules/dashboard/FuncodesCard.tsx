import React, { useEffect, useState, useCallback } from "react";

const funcodeLines = [
  "Code BREAK = Notstand ausrufen",
  "Code GREEN = Notstand aufheben",
  "Code YELLOW = Im PD einfinden.",
  "Code BLACK = Jegliche Staatsbeamten sammeln und schützen",
  "",
  "Code 1: Normale Streifenfahrt",
  "Code 2: Einsatzfahrt mit Blaulicht",
  "Code 3: Einsatzfahrt mit Blaulicht und Sirene",
  "Code 4: Einsatz abgeschlossen",
  "Code 10: Verstärkung benötigt",
  "",
  "10-01: Dienstantritt",
  "10-02: Dienstende",
  "10-03: Information",
  "10-04: Verstanden",
  "10-08: Abwesend/nicht funkbereit",
  "10-15: Officer am Boden",
  "10-18: Anfahrt zum Gefängnis",
  "10-20: Ankunft zum SCPD",
  "10-23: Aktueller Standort",
  "10-30: Ablösung benötigt",
  "10-35: Dienstmeldung/Einteilung",
  "10-55: Verkehrsunfall",
  "10-56: Hochsicherhafte",
  "10-80: Verfolgungsjagd",
  "11-99: Officer unter Bedrängnis",
  "11-90: Officer unter Beschuss",
  "",
  "Status 1: Verfügbar am SCPD",
  "Status 2: Verfügbar auf Funk",
  "Status 3: Auf Einsatzfahrt",
  "Status 4: Am Einsatzort",
  "Status 5: Unterstützungsanfrage",
  "Status 6: Nicht einsatzbereit",
  "Status 7: Pause",
  "Status 8: Sprechwunsch",
];

const svgWidth = 860;
const lineHeight = 34;
const svgHeight = 60 + funcodeLines.length * lineHeight;

const funcodeSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='${svgWidth}' height='${svgHeight}' viewBox='0 0 ${svgWidth} ${svgHeight}'>
  <defs>
    <linearGradient id='bg' x1='0%' y1='0%' x2='100%' y2='100%'>
      <stop offset='0%' stop-color='#0f172a'/>
      <stop offset='100%' stop-color='#030712'/>
    </linearGradient>
  </defs>
  <rect x='0' y='0' width='${svgWidth}' height='${svgHeight}' rx='32' fill='url(#bg)' stroke='rgba(148,163,184,0.35)' />
  <style>
    text { font-family: "Inter", "Segoe UI", sans-serif; font-size: 22px; fill: #f8fafc; }
    .highlight { fill: #93c5fd; font-weight: 600; }
  </style>
  ${funcodeLines
    .map((line, index) => {
      const y = 40 + index * lineHeight;
      const isHighlight = /^(Code|10-|11-|Status)/.test(line);
      const text = line.length ? line.replace(/&/g, "&amp;") : " ";
      return `<text x='32' y='${y}' class='${isHighlight ? "highlight" : ""}'>${text}</text>`;
    })
    .join("")}
</svg>`;

const funcodeImage = `data:image/svg+xml;utf8,${encodeURIComponent(funcodeSvg)}`;

export const FuncodesCard: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  // Keyboard shortcuts only when open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "+" || (e.key === "=" && e.shiftKey)) setZoom((z) => Math.min(2.5, +(z + 0.1).toFixed(2)));
      if (e.key === "-") setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)));
      if (e.key.toLowerCase() === "r") setZoom(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (!open) return;
    if (e.ctrlKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setZoom((z) => {
        const next = z + delta;
        return Math.min(2.5, Math.max(0.5, +next.toFixed(2)));
      });
    }
  }, [open]);

  const inc = () => setZoom((z) => Math.min(2.5, +(z + 0.1).toFixed(2)));
  const dec = () => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)));
  const reset = () => setZoom(1);
  const download = () => {
    const a = document.createElement("a");
    a.href = funcodeImage;
    a.download = "funkcodes.svg";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <section className={`funcodes-card${open ? " funcodes-card--open" : ""}`}>
      <header>
        <p className="panel-eyebrow">Funkcodes</p>
        <h3>Schnellreferenz</h3>
      </header>
      {!open && (
        <button
          type="button"
          className="funcodes-card__thumb"
          onClick={() => { setZoom(1); setOpen(true); }}
          aria-label="Funkcodes vergrößert anzeigen"
        >
          <img src={funcodeImage} alt="Referenzliste der Funk- und Statuscodes" loading="lazy" />
        </button>
      )}
      {open && (
        <div className="funcodes-inline" onWheel={handleWheel}>
          <div className="funcodes-inline__actions">
            <div className="funcodes-modal__zoom-buttons" aria-label="Zoom Steuerung">
              <button type="button" className="ghost" onClick={dec} aria-label="Zoom verringern">−</button>
              <button type="button" className="ghost" onClick={inc} aria-label="Zoom erhöhen">+</button>
              <button type="button" className="ghost" onClick={reset} aria-label="Zoom zurücksetzen">Reset</button>
              <button type="button" className="ghost" onClick={download} aria-label="SVG herunterladen">Download</button>
              <span className="funcodes-modal__zoom-indicator" aria-live="polite">{Math.round(zoom * 100)}%</span>
            </div>
            <button type="button" className="ghost" onClick={() => setOpen(false)} aria-label="Schließen">Schließen</button>
          </div>
          <div className="funcodes-inline__canvas" style={{ transform: `scale(${zoom})` }}>
            <img src={funcodeImage} alt="Funkcodes groß" />
          </div>
        </div>
      )}
    </section>
  );
};
