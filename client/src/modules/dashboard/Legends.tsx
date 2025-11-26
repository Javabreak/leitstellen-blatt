import type { RadioCode, StatusCode } from "../../api/types";
import { StatusBadge } from "../../components/StatusBadge";
import { LegendCard } from "../../components/LegendCard";

interface LegendsProps {
  statuses: StatusCode[];
  radioCodes: RadioCode[]; // kept for compatibility but not rendered
}

export const Legends = ({ statuses }: LegendsProps) => {
  return (
    <aside className="legends">
      <LegendCard title="Status Codes" description="Ampel für schnelle Übersicht">
        <ul>
          {statuses.map((status) => (
            <li key={status.id} className="legends__status-row">
              <StatusBadge status={status} compact />
              <span className="legends__status-description">{status.description ?? status.label}</span>
            </li>
          ))}
        </ul>
      </LegendCard>
    </aside>
  );
};
