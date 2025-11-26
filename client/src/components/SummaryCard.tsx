interface SummaryCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: string;
  accent?: string;
}

/*************  ✨ Windsurf Command ⭐  *************/
/*******  b372e104-c1e5-49db-8a93-f6049172524c  *******/
export const SummaryCard = ({ label, value, sublabel, icon, accent }: SummaryCardProps) => {
  const accentColor = accent ?? "#60a5fa";

  return (
    <article
      className="summary-card"
      style={{ borderColor: accentColor, boxShadow: `0 10px 35px ${accentColor}20` }}
    >
      <div
        className="summary-card__icon"
        aria-hidden
        style={{ background: `${accentColor}25`, color: accentColor }}
      >
        <span>{icon ?? "⬤"}</span>
      </div>
      <div>
        <p className="summary-card__label">{label}</p>
        <p className="summary-card__value">{value}</p>
        {sublabel && <p className="summary-card__sublabel">{sublabel}</p>}
      </div>
    </article>
  );
};
