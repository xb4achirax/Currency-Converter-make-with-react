export const RANGES = [
  { key: "1D", days: 1 },
  { key: "1W", days: 7 },
  { key: "1M", days: 30 },
  { key: "3M", days: 90 },
  { key: "1Y", days: 365, group: "week" },
  { key: "5Y", days: 1825, group: "week" },
];

export function startDays(days) {
  if (!Number.isFinite(days) || days < 0) {
    throw new Error(`Invalid range value: ${days}`);
  }

  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}