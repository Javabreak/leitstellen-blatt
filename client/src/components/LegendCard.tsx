import type { PropsWithChildren } from "react";

interface LegendCardProps extends PropsWithChildren {
  title: string;
  description?: string;
}

export const LegendCard = ({ title, description, children }: LegendCardProps) => {
  return (
    <section className="legend-card">
      <div>
        <p className="legend-card__title">{title}</p>
        {description && <p className="legend-card__subtitle">{description}</p>}
      </div>
      <div className="legend-card__body">{children}</div>
    </section>
  );
};
