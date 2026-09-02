/** Parse stored durations like "5 Min", "10", 15 into minutes. */
export function parseDurationMinutes(duration, fallback = 30) {
  const n = parseInt(String(duration ?? "").replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function formatDurationLabel(duration, fallback = 30) {
  const mins = parseDurationMinutes(duration, fallback);
  return `${mins} ${mins === 1 ? "minute" : "minutes"}`;
}
