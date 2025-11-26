import type { Unit } from "../../api/types";
import { StatusBadge } from "../../components/StatusBadge";
import { truncate } from "../../utils/format";

interface PriorityPanelProps {
  units: Unit[];
  onEdit: (unit: Unit) => void;
}

export const PriorityPanel = ({ units, onEdit }: PriorityPanelProps) => {
  const highlights = [...units]
    .filter((unit) => (unit.priority ?? 0) > 0 || (unit.remarks ?? "").length > 0)
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
    .slice(0, 4);

  return (
    <section className="priority-panel">
      <div className="priority-panel__header">
        <div>
          <p className="panel-eyebrow">Fokus</p>
          <h3>Kritische Einsätze</h3>
        </div>
      </div>
      {highlights.length === 0 ? (
        <p className="priority-panel__empty">Aktuell keine offenen Prioritäten 🎉</p>
      ) : (
        <ul className="priority-panel__list">
          {highlights.map((unit) => (
            <li key={unit.id} className="priority-panel__item">
              <div>
                <div className="priority-panel__meta">
                  <span className="priority-panel__callsign">{unit.callsign}</span>
                  {unit.priority ? <span className="priority-chip">P{unit.priority}</span> : null}
                </div>
                <p className="priority-panel__name">{unit.primaryName ?? unit.radioName}</p>
                {unit.remarks && <p className="priority-panel__remarks">{truncate(unit.remarks, 60)}</p>}
              </div>
              <div className="priority-panel__actions">
                <StatusBadge status={unit.status} compact />
                <button type="button" className="ghost" onClick={() => onEdit(unit)}>
                  Öffnen
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
