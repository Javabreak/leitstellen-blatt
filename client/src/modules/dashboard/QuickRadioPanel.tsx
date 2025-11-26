import React, { useState } from "react";
import type { RadioCode } from "../../api/types";

interface QuickRadioPanelProps {
  radioCodes: RadioCode[];
}

// A lightweight Kurzwahl panel for frequently used Funkverkehr codes.
// Clicking a code copies it to clipboard and gives brief visual feedback.
export const QuickRadioPanel: React.FC<QuickRadioPanelProps> = ({ radioCodes }) => {
  const [lastCopied, setLastCopied] = useState<string | null>(null);

  const topCodes = radioCodes
    .slice() // copy
    .sort((a, b) => a.order - b.order)
    .slice(0, 8); // limit for simplicity; adjust if needed

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setLastCopied(code);
      setTimeout(() => setLastCopied((prev) => (prev === code ? null : prev)), 2500);
    } catch (err) {
      console.warn("Clipboard copy failed", err);
    }
  };

  return (
    <section className="quick-radio-panel">
      <header className="quick-radio-panel__head">
        <p className="panel-eyebrow">Kurzwahl</p>
        <h3>Funkverkehr</h3>
      </header>
      <div className="quick-radio-panel__buttons">
        {topCodes.map((rc) => {
          const isActive = rc.code === lastCopied;
          return (
            <button
              key={rc.code}
              type="button"
              onClick={() => handleCopy(rc.code)}
              className={`quick-radio-btn${isActive ? " quick-radio-btn--active" : ""}`}
              style={{
                borderColor: rc.color,
                color: rc.color,
                background: isActive ? rc.color : "transparent",
              }}
              title={`${rc.code} · ${rc.label}\n${rc.description ?? ""}\nKlick zum Kopieren`}
              aria-pressed={isActive}
            >
              <span className="quick-radio-btn__code">{rc.code}</span>
              <span className="quick-radio-btn__label">{rc.label}</span>
            </button>
          );
        })}
      </div>
      <p className="quick-radio-panel__hint">Klick kopiert den Code in die Zwischenablage.</p>
    </section>
  );
};
