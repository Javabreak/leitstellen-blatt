import type { StatusCode } from "../api/types";

type Props = {
  status: StatusCode;
  compact?: boolean;
};

export const StatusBadge = ({ status, compact = false }: Props) => {
  const description = status.description?.trim();

  return (
    <span
      className={`status-badge${compact ? " status-badge--compact" : ""}`}
      style={{
        background: status.backgroundColor,
        color: status.textColor,
        borderColor: status.accentColor,
      }}
      title={description || `${status.code} · ${status.label}`}
    >
      <span className="status-badge__indicator" style={{ backgroundColor: status.accentColor }} />
      <span className="status-badge__code">{status.code}</span>
      <span className="status-badge__meta">
        <span className="status-badge__label">{status.label}</span>
        {!compact && description ? <span className="status-badge__description">{description}</span> : null}
      </span>
    </span>
  );
};
