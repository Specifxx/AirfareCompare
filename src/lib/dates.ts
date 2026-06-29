// Runtime date helpers (use the real clock — not part of deterministic generation).
export function todayYmd(): string {
  return new Date().toISOString().slice(0, 10);
}
export function addDaysYmd(ymd: string, days: number): string {
  const d = new Date(ymd + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function defaultDepartDate(): string {
  return addDaysYmd(todayYmd(), 35);
}
export function defaultReturnDate(): string {
  return addDaysYmd(todayYmd(), 42);
}
