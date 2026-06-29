// Tiny deterministic helpers — no Date.now()/Math.random() in data generation so
// the same search always yields the same offers (lets the offer detail page
// regenerate an offer from its id without any storage).

// cyrb53 string hash → 32-bit seed.
export function hashSeed(str: string): number {
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h1 ^ h2) >>> 0;
}

// mulberry32 PRNG factory.
export function rng(seed: number) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededRng(...parts: (string | number)[]) {
  return rng(hashSeed(parts.join("|")));
}

export const pick = <T>(r: () => number, arr: T[]): T => arr[Math.floor(r() * arr.length)];
export const between = (r: () => number, min: number, max: number) => min + r() * (max - min);
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

// Great-circle distance in km.
export function haversineKm(
  a: { lat: number; lon: number },
  b: { lat: number; lon: number }
): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h))));
}

// Parse a naive "YYYY-MM-DDTHH:mm" string as UTC so rendering is deterministic
// regardless of the server's timezone.
function parseUtc(iso: string): Date {
  if (/[zZ]|[+-]\d\d:?\d\d$/.test(iso)) return new Date(iso);
  return new Date((iso.length === 16 ? iso + ":00" : iso) + "Z");
}

// Add minutes to an ISO-ish "YYYY-MM-DDTHH:mm" string, return same format.
export function addMinutes(iso: string, mins: number): string {
  const d = parseUtc(iso);
  d.setUTCMinutes(d.getUTCMinutes() + mins);
  return d.toISOString().slice(0, 16);
}

export function minutesBetween(a: string, b: string): number {
  return Math.round((parseUtc(b).getTime() - parseUtc(a).getTime()) / 60000);
}

export function hourOf(iso: string): number {
  return parseUtc(iso).getUTCHours();
}

export function fmtDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function fmtTime(iso: string): string {
  const d = parseUtc(iso);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

export function fmtDayMon(iso: string): string {
  const d = parseUtc(iso.length === 10 ? iso + "T00:00" : iso);
  return d.toUTCString().slice(5, 11); // "12 Aug"
}

// Day offset between two YYYY-MM-DD strings (b - a, in whole days).
export function dayDiff(a: string, b: string): number {
  const da = new Date(a + "T00:00:00Z").getTime();
  const db = new Date(b + "T00:00:00Z").getTime();
  return Math.round((db - da) / 86400000);
}

export function addDays(ymd: string, days: number): string {
  const d = new Date(ymd + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
