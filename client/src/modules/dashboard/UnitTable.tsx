import React, { useEffect, useMemo, useState, useRef } from "react";
import type { CSSProperties } from "react";
import type { StatusCode, Unit, UpdateUnitPayload } from "../../api/types";
import { StatusBadge } from "../../components/StatusBadge";
import { truncate } from "../../utils/format";

interface UnitTableProps {
  units: Unit[];
  statuses: StatusCode[];
  onEdit: (unit: Unit) => void;
  onArchive?: (unit: Unit) => void; // optional legacy prop
  onStatusChange: (unit: Unit, statusId: number) => void;
  onFieldChange: (unit: Unit, payload: UpdateUnitPayload) => void;
}

type CrewField = {
  label: string;
  dnKey: keyof UpdateUnitPayload;
  nameKey: keyof UpdateUnitPayload;
};

const crewConfig: CrewField[] = [
  { label: "Fahrer", dnKey: "dnPrimary", nameKey: "primaryName" },
  { label: "Caller", dnKey: "dnCaller", nameKey: "callerName" },
  { label: "Beifahrer", dnKey: "dnPassenger", nameKey: "passengerName" },
];

const normalize = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
};

const CrewInput: React.FC<{
  value?: string | null;
  placeholder?: string;
  maxLength?: number;
  onCommit: (value: string | null) => void;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
}> = ({ value, placeholder, onCommit, maxLength = 32, inputProps }) => {
  const [draft, setDraft] = useState(value ?? "");
  useEffect(() => setDraft(value ?? ""), [value]);
  const commit = () => {
    const normalized = normalize(draft);
    if ((value ?? null) === normalized) return;
    onCommit(normalized);
  };
  return (
    <input
      className="crew-input"
      value={draft}
      maxLength={maxLength}
      placeholder={placeholder}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      {...(inputProps ?? {})}
    />
  );
};

export const UnitTable: React.FC<UnitTableProps> = ({ units, statuses, onEdit, onArchive: _onArchive, onStatusChange, onFieldChange }) => {
  const orderedStatuses: StatusCode[] = useMemo(() => [...statuses], [statuses]);
  const quickStatuses: StatusCode[] = useMemo(() => orderedStatuses.slice(0, 4), [orderedStatuses]);
  // Columns excluding expander control
  const DETAIL_COLUMNS = 6; // Rufname, Status, Fahrer, Caller, Beifahrer, Aktionen
  const SIMPLE_COLUMNS = 3; // Rufname, Status, Aktionen
  const CONTROL_COLUMNS = 1; // Combined controls (Drag + Expander)
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [simpleView, setSimpleView] = useState<boolean>(true);
  const [expanded, setExpanded] = useState<Set<number | string>>(() => new Set());
  const [unitOrder, setUnitOrder] = useState<Array<number | string>>([]);
  const [dragOverId, setDragOverId] = useState<number | string | null>(null);

  const preserveScrollAndFocus = async (unitId: number | string, field: string, fn: () => Promise<void> | void) => {
    const container = containerRef.current;
    const prevScroll = container ? container.scrollTop : 0;
    const active = document.activeElement as HTMLElement | null;
    const activeUnit = active?.dataset?.unitId;
    const activeField = active?.dataset?.field;
    await Promise.resolve(fn());
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (container) container.scrollTop = prevScroll;
        const selector = `[data-unit-id="${unitId}"][data-field="${field}"]`;
        const el = document.querySelector<HTMLInputElement>(selector);
        if (el) el.focus();
        else if (activeUnit && activeField) {
          const sel = `[data-unit-id="${activeUnit}"][data-field="${activeField}"]`;
          const prev = document.querySelector<HTMLInputElement>(sel);
          if (prev) prev.focus();
        }
      });
    });
  };

  const buildClearPayload = (): UpdateUnitPayload => ({
    dnPrimary: null,
    primaryName: null,
    dnCaller: null,
    callerName: null,
    dnPassenger: null,
    passengerName: null,
  });

  const handleClearCrew = (unit: Unit) => {
    const payload = buildClearPayload();
    // Use preserveScrollAndFocus if an input is focused; pick primary DN as fallback field
    const active = document.activeElement as HTMLElement | null;
    const field = active?.dataset?.field || "dnPrimary";
    preserveScrollAndFocus(unit.id, field, () => onFieldChange(unit, payload));
  };

  const unitsOrdered = useMemo(() => {
    // Initial logical ordering (reinforcement first) used only for first-time order and reset button
    const reinforcement = units.filter((u) => u.status?.code === "04");
    const rest = units.filter((u) => u.status?.code !== "04");
    return [...reinforcement, ...rest];
  }, [units]);

  // Initialize / reconcile unitOrder whenever units change
  useEffect(() => {
    if (!units.length) {
      setUnitOrder([]);
      return;
    }
    setUnitOrder((prev) => {
      if (!prev.length) return unitsOrdered.map((u) => u.id); // first load adopts logical ordering
      // Filter removed units & append new units at end
      const currentIds = units.map((u) => u.id);
      const filtered = prev.filter((id) => currentIds.includes(Number(id)));
      const missing = currentIds.filter((id) => !filtered.includes(id));
      return [...filtered, ...missing];
    });
  }, [units, unitsOrdered]);

  const displayedUnits: Unit[] = useMemo(() => {
    const map = new Map(units.map((u) => [u.id, u]));
    return unitOrder.map((id) => map.get(Number(id))).filter(Boolean) as Unit[];
  }, [unitOrder, units]);

  const reorder = (order: Array<number | string>, sourceId: number | string, targetId: number | string) => {
    if (sourceId === targetId) return order;
    const sIndex = order.indexOf(sourceId);
    const tIndex = order.indexOf(targetId);
    if (sIndex === -1 || tIndex === -1) return order;
    const next = [...order];
    next.splice(sIndex, 1);
    const insertIndex = next.indexOf(targetId);
    next.splice(insertIndex, 0, sourceId);
    return next;
  };

  const handleDragStart = (e: React.DragEvent, unitId: number | string) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(unitId));
  };
  const handleDragEnterRow = (e: React.DragEvent, targetId: number | string) => {
    e.preventDefault();
    setDragOverId(targetId);
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };
  const handleDrop = (e: React.DragEvent, targetId: number | string) => {
    e.preventDefault();
    const sourceIdRaw = e.dataTransfer.getData("text/plain");
    const sourceId = Number(sourceIdRaw);
    if (!sourceIdRaw || Number.isNaN(sourceId)) {
      setDragOverId(null);
      return;
    }
    setUnitOrder((prev) => reorder(prev, sourceId, targetId));
    setDragOverId(null);
  };

  const resetOrder = () => setUnitOrder(unitsOrdered.map((u) => u.id));

  return (
    <div className="unit-table__container" ref={containerRef}>
      <div className="unit-table__toolbar">
        <button
          type="button"
          className="ghost unit-table__toggle-view"
          onClick={() => setSimpleView((v) => !v)}
        >
          {simpleView ? "Detailansicht" : "Einfache Ansicht"}
        </button>
        <button
          type="button"
          className="ghost unit-table__toggle-view"
          onClick={resetOrder}
          title="Logische Reihenfolge (Verstärkung zuerst) wiederherstellen"
        >
          Reihenfolge zurücksetzen
        </button>
      </div>
      <table className="unit-table unit-table--simple">
        <caption className="unit-table__caption">Einheiten</caption>
        <thead>
          <tr>
            <th></th>
            <th>Rufname</th>
            <th>Status</th>
            {!simpleView && <th>Fahrer</th>}
            {!simpleView && <th>Caller</th>}
            {!simpleView && <th>Beifahrer</th>}
            <th>Aktionen</th>
          </tr>
        </thead>
        <tbody>
          {units.length === 0 ? (
            <tr className="unit-table__empty-row">
              <td colSpan={(simpleView ? SIMPLE_COLUMNS : DETAIL_COLUMNS) + CONTROL_COLUMNS}>Keine Einheiten vorhanden</td>
            </tr>
          ) : (
            displayedUnits.map((unit) => {
              const isBusy = Boolean(unit.primaryName?.trim() || unit.dnPrimary?.trim());
              const rowClass = [
                "unit-table__row",
                isBusy ? "unit-table__row--busy" : "unit-table__row--available",
                unit.priority > 0 ? "unit-table__row--priority" : "",
                unit.status?.code === "04" ? "unit-table__row--reinforcement" : "",
                unit.status?.code === "05" ? "unit-table__row--code05" : "",
                dragOverId === unit.id ? "unit-table__row--drag-over" : "",
              ]
                .filter(Boolean)
                .join(" ");
              const isExpanded = expanded.has(unit.id);
              const toggleExpand = () => {
                setExpanded((prev) => {
                  const next = new Set(prev);
                  if (next.has(unit.id)) next.delete(unit.id);
                  else next.add(unit.id);
                  return next;
                });
              };
              const detailsId = `unit-details-${unit.id}`;
              const showStatusDescription = unit.status?.description?.trim();
              const hasPriority = unit.priority > 0;
              return (
                <React.Fragment key={unit.id}>
                  <tr
                    className={rowClass}
                    style={{
                      ["--unit-accent" as const]: unit.status?.accentColor ?? "rgba(96, 165, 250, 0.85)",
                      ["--unit-accent-soft" as const]: unit.status?.backgroundColor ?? "rgba(37, 99, 235, 0.15)",
                    } as CSSProperties}
                    onDragEnter={(e) => handleDragEnterRow(e, unit.id)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, unit.id)}
                  >
                    <td className="unit-table__controls-cell">
                      <div className="unit-table__controls">
                        <button
                          type="button"
                          className="unit-table__drag-handle"
                          draggable
                          aria-label="Einheit verschieben"
                          title="Zum Verschieben klicken und halten"
                          onDragStart={(e) => handleDragStart(e, unit.id)}
                        >
                          ☰
                        </button>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={detailsId}
                          className={`unit-table__expander${isExpanded ? " unit-table__expander--open" : ""}`}
                          onClick={toggleExpand}
                          title={isExpanded ? "Details zuklappen" : "Details aufklappen"}
                        >
                          ▸
                        </button>
                      </div>
                    </td>
                    <td>
                      <strong className="simple-table__callsign">{unit.callsign}</strong>
                      <div className="simple-table__status-text">{unit.status?.label ?? "Status unbekannt"}</div>
                      {simpleView && isBusy && (
                        <div className="unit-table__crew-inline" title="Crew Übersicht">
                          {crewConfig.map((slot) => {
                            const dn = unit[slot.dnKey as keyof Unit] as string | null;
                            const name = unit[slot.nameKey as keyof Unit] as string | null;
                            if (!dn && !name) return null;
                            return (
                              <span key={`inline-${unit.id}-${slot.label}`}>{(dn || "—").toString()} {name ? truncate(name, 14) : ""}</span>
                            );
                          })}
                        </div>
                      )}
                      {!simpleView && unit.remarks ? (
                        <div className="simple-table__remarks" title={unit.remarks}>
                          {truncate(unit.remarks, 64)}
                        </div>
                      ) : null}
                      {hasPriority && !simpleView && (
                        <div className="unit-table__priority-chip" title={`Priorität ${unit.priority}`}>PRIO {unit.priority}</div>
                      )}
                    </td>
                    <td className="simple-table__status">
                      <div className="simple-table__status-badge">
                        <StatusBadge status={unit.status} />
                      </div>
                      {quickStatuses.length ? (
                        <div className="simple-table__quick-statuses">
                          {quickStatuses.map((status: StatusCode) => (
                            <button
                              key={`${unit.id}-${status.id}-qs`}
                              type="button"
                              className={`simple-chip${status.id === unit.statusId ? " simple-chip--active" : ""}`}
                              style={{
                                borderColor: status.accentColor,
                                backgroundColor: status.id === unit.statusId ? status.backgroundColor : "transparent",
                                color: status.id === unit.statusId ? status.textColor : status.accentColor,
                              }}
                              title={`Setze Status ${status.code} · ${status.label}`}
                              aria-pressed={status.id === unit.statusId}
                              onClick={() => status.id !== unit.statusId && onStatusChange(unit, status.id)}
                            >
                              {status.code}
                            </button>
                          ))}
                        </div>
                      ) : null}
                      <select
                        className="simple-table__status-select"
                        value={unit.statusId}
                        onChange={(e) => onStatusChange(unit, Number(e.target.value))}
                      >
                        {orderedStatuses.map((status: StatusCode) => (
                          <option key={status.id} value={status.id}>
                            {status.code} · {status.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    {!simpleView &&
                      crewConfig.map((slot) => (
                        <td key={`${unit.id}-${slot.label}`} className="simple-table__crew">
                          <div className="simple-table__crew-field">
                            <CrewInput
                              value={unit[slot.dnKey as keyof Unit] as string | null}
                              placeholder="123"
                              maxLength={8}
                              inputProps={{ "data-unit-id": String(unit.id), "data-field": String(slot.dnKey) } as any}
                              onCommit={(val) =>
                                preserveScrollAndFocus(unit.id, String(slot.dnKey), () =>
                                  Promise.resolve(onFieldChange(unit, { [slot.dnKey]: val } as UpdateUnitPayload)),
                                )
                              }
                            />
                          </div>
                          <div className="simple-table__crew-field">
                            <CrewInput
                              value={unit[slot.nameKey as keyof Unit] as string | null}
                              placeholder={slot.label}
                              maxLength={32}
                              inputProps={{ "data-unit-id": String(unit.id), "data-field": String(slot.nameKey) } as any}
                              onCommit={(val) =>
                                preserveScrollAndFocus(unit.id, String(slot.nameKey), () =>
                                  Promise.resolve(onFieldChange(unit, { [slot.nameKey]: val } as UpdateUnitPayload)),
                                )
                              }
                            />
                          </div>
                        </td>
                      ))}
                    <td>
                      <div className="unit-table__actions simple-table__actions">
                        <button type="button" onClick={() => onEdit(unit)}>
                          Bearbeiten
                        </button>
                        <button className="ghost" type="button" onClick={() => handleClearCrew(unit)} title="Crew Eingaben leeren">
                          Leeren
                        </button>
                      </div>
                    </td>
                  </tr>
                  {simpleView && (
                    <tr
                      id={detailsId}
                      className={`unit-table__details-row${isExpanded ? " unit-table__details-row--open" : ""}`}
                      aria-hidden={!isExpanded}
                      style={!isExpanded ? { display: "none" } : undefined}
                    >
                      <td colSpan={(simpleView ? SIMPLE_COLUMNS : DETAIL_COLUMNS) + CONTROL_COLUMNS}>
                        <div className="unit-table__details-wrapper">
                          <div className="unit-table__details">
                            {unit.priority > 0 && (
                              <div className="unit-table__details-section">
                                <h4>Priorität</h4>
                                <p>Aktuelle Priorität: {unit.priority}</p>
                              </div>
                            )}
                            {showStatusDescription && (
                              <div className="unit-table__details-section">
                                <h4>Statusbeschreibung</h4>
                                <p>{unit.status.description}</p>
                              </div>
                            )}
                            {unit.remarks && (
                              <div className="unit-table__details-section">
                                <h4>Bemerkungen</h4>
                                <p>{unit.remarks}</p>
                              </div>
                            )}
                            <div className="unit-table__details-section">
                              <h4>Crew</h4>
                              <div className="unit-table__details-crew">
                                {crewConfig.map((slot) => (
                                  <div key={`${unit.id}-detail-${slot.label}`} className="unit-table__details-crew-field">
                                    <CrewInput
                                      value={unit[slot.dnKey as keyof Unit] as string | null}
                                      placeholder="123"
                                      maxLength={8}
                                      inputProps={{ "data-unit-id": String(unit.id), "data-field": String(slot.dnKey) } as any}
                                      onCommit={(val) =>
                                        preserveScrollAndFocus(unit.id, String(slot.dnKey), () =>
                                          Promise.resolve(onFieldChange(unit, { [slot.dnKey]: val } as UpdateUnitPayload)),
                                        )
                                      }
                                    />
                                    <CrewInput
                                      value={unit[slot.nameKey as keyof Unit] as string | null}
                                      placeholder={slot.label}
                                      maxLength={32}
                                      inputProps={{ "data-unit-id": String(unit.id), "data-field": String(slot.nameKey) } as any}
                                      onCommit={(val) =>
                                        preserveScrollAndFocus(unit.id, String(slot.nameKey), () =>
                                          Promise.resolve(onFieldChange(unit, { [slot.nameKey]: val } as UpdateUnitPayload)),
                                        )
                                      }
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
