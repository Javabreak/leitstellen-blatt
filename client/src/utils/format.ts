export const buildPersonLabel = (dn?: string | null, name?: string | null, rank?: string | null) => {
  const parts = [dn?.trim(), name?.trim(), rank?.trim()].filter(Boolean);
  return parts.join(" · ") || "-";
};

export const truncate = (value?: string | null, length = 32) => {
  if (!value) return "-";
  return value.length > length ? `${value.slice(0, length)}…` : value;
};
