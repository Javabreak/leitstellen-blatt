import { useEffect, useState } from "react";

interface LiveIndicatorProps {
  updatedAt?: number;
  isSyncing: boolean;
}

export const LiveIndicator = ({ updatedAt, isSyncing }: LiveIndicatorProps) => {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const secondsAgo = updatedAt ? Math.max(0, Math.round((now - updatedAt) / 1000)) : null;
  const timeLabel = secondsAgo === null ? "Synchronisiere…" : secondsAgo === 0 ? "Gerade eben" : `vor ${secondsAgo}s`;

  return (
    <div className={`live-indicator${isSyncing ? " live-indicator--sync" : ""}`}>
      <span className="live-indicator__dot" aria-hidden />
      <span className="live-indicator__label">Live</span>
      <span className="live-indicator__time">{timeLabel}</span>
    </div>
  );
};
