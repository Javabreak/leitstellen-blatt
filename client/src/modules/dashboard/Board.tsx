import { useMemo } from "react";
import dayjs from "dayjs";
import "dayjs/locale/de";
import { useMetadata, useUnits, useCreateUnit, useUpdateUnit, useArchiveUnit, useUpdateStatus } from "../../api/hooks";
import type { CreateUnitPayload, Unit, UpdateUnitPayload } from "../../api/types";
import { useUiStore } from "../../store/uiStore";
import { Legends } from "./Legends";
import { UnitTable } from "./UnitTable";
import { UnitDrawer } from "./UnitDrawer";
import { SummaryCard } from "../../components/SummaryCard";
import { PriorityPanel } from "./PriorityPanel";
import { FuncodesCard } from "./FuncodesCard";
import { ThemeToggle } from "../../components/ThemeToggle";
import { LiveIndicator } from "../../components/LiveIndicator";
import { DutyStamp } from "../../components/DutyStamp";
import { Link } from "react-router-dom";

dayjs.locale("de");

export const LeitstellenBoard = () => {
  const { data: metadata, isLoading: metadataLoading } = useMetadata();
  const unitsQuery = useUnits();
  const { data: units, isLoading: unitsLoading, isFetching: unitsFetching, dataUpdatedAt: unitsUpdatedAt } = unitsQuery;

  const createUnit = useCreateUnit();
  const updateUnit = useUpdateUnit();
  const archiveUnitMutation = useArchiveUnit();
  const updateStatus = useUpdateStatus();

  const { isUnitDrawerOpen, editingUnit, openUnitDrawer, closeUnitDrawer } = useUiStore();

  const defaultStatusId = metadata?.statuses.find((status) => status.isDefault)?.id ?? metadata?.statuses[0]?.id;

  const handleDrawerSubmit = async (values: CreateUnitPayload, unit?: Unit) => {
    if (unit) {
      await updateUnit.mutateAsync({ unitId: unit.id, payload: values });
    } else {
      await createUnit.mutateAsync({ ...values, statusId: values.statusId ?? defaultStatusId ?? values.statusId });
    }
  };

  const handleArchive = (unit: Unit) => archiveUnitMutation.mutate(unit.id);

  const handleStatusChange = (unit: Unit, statusId: number) => {
    updateStatus.mutate({ unitId: unit.id, statusId });
  };

  const handleInlineFieldChange = (unit: Unit, payload: UpdateUnitPayload) => {
    updateUnit.mutate({ unitId: unit.id, payload });
  };

  const hasData = useMemo(() => (units?.length ?? 0) > 0, [units]);

  const totalUnits = units?.length ?? 0;
  const availableUnits = units?.filter((unit) => unit.statusId === defaultStatusId).length ?? 0;
  const priorityUnits = units?.filter((unit) => (unit.priority ?? 0) > 0).length ?? 0;
  const notedUnits = units?.filter((unit) => Boolean(unit.remarks)).length ?? 0;

  const now = dayjs();
  const summaryCards = metadata && units ? (
    [
      {
        label: "Aktive Einheiten",
        value: totalUnits,
        sublabel: `${metadata.statuses.length} Statuscodes gepflegt`,
        icon: "🚨",
        accent: "#38bdf8",
      },
      {
        label: "Verfügbar",
        value: availableUnits,
        sublabel: metadata.statuses.find((s) => s.id === defaultStatusId)?.label ?? "",
        icon: "✅",
        accent: "#34d399",
      },
      {
        label: "Priorität",
        value: priorityUnits,
        sublabel: "mit erhöhter Dringlichkeit",
        icon: "⚡",
        accent: "#fbbf24",
      },
      {
        label: "Mit Notiz",
        value: notedUnits,
        sublabel: "Bemerkungen dokumentiert",
        icon: "📝",
        accent: "#a855f7",
      },
    ]
  ) : [];

  return (
    <div className="dashboard-shell">
      <header className="hero-card">
        <div>
          <div className="hero-pill">Live Leitstelle</div>
          <h1>Leitstellenblatt</h1>
          <p>Schnellstes Board für Funk & Einsatzkoordination</p>
        </div>
        <div className="hero-meta">
          <div>
            <p>{now.format("dddd, DD.MM.YYYY")}</p>
            <span>{now.format("HH:mm [Uhr]")}</span>
          </div>
          <div className="hero-meta__actions">
            <LiveIndicator updatedAt={unitsUpdatedAt} isSyncing={unitsFetching} />
            <DutyStamp />
            <Link to="/dienst" className="ghost" style={{ alignSelf: "flex-start" }}>
              Dienstzeiten
            </Link>
            <ThemeToggle />
            <button type="button" onClick={() => openUnitDrawer()}>
              + Einheit anlegen
            </button>
          </div>
        </div>
      </header>

      {summaryCards.length > 0 && (
        <section className="summary-grid">
          {summaryCards.map((card) => (
            <SummaryCard key={card.label} {...card} />
          ))}
        </section>
      )}

      <section className="board-grid">
        <div className="card-panel">
          <div className="card-panel__head">
            <div>
              <p className="panel-eyebrow">Aktive Einheiten</p>
              <h2>{unitsLoading ? "Lädt…" : hasData ? `${totalUnits} Einheiten` : "Noch keine Einheiten"}</h2>
            </div>
            <div className="card-panel__buttons">
              <button type="button" className="ghost" onClick={() => openUnitDrawer()}>
                Einheit hinzufügen
              </button>
            </div>
          </div>

          {metadataLoading || unitsLoading ? (
            <div className="board-widget__placeholder">Daten werden geladen…</div>
          ) : metadata && units ? (
            <UnitTable
              units={units}
              statuses={metadata.statuses}
              onEdit={openUnitDrawer}
              onArchive={handleArchive}
              onStatusChange={handleStatusChange}
              onFieldChange={handleInlineFieldChange}
            />
          ) : (
            <div className="board-widget__placeholder">Keine Daten verfügbar. Prüfe die Verbindung zur API.</div>
          )}
        </div>

        <aside className="side-stack">
          {units && units.length > 0 && <PriorityPanel units={units} onEdit={openUnitDrawer} />}
          {metadata && <Legends statuses={metadata.statuses} radioCodes={metadata.radioCodes} />}
          <FuncodesCard />
        </aside>
      </section>

      {metadata && (
        <UnitDrawer
          open={isUnitDrawerOpen}
          statuses={metadata.statuses}
          editingUnit={editingUnit}
          onClose={closeUnitDrawer}
          onSubmit={handleDrawerSubmit}
          loading={createUnit.isPending || updateUnit.isPending}
        />
      )}
    </div>
  );
};
