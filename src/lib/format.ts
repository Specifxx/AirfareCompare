// Currency + small formatting helpers. All money stored as integer minor units.
import { MARKETS } from "./country";
import type { Market } from "./types";

const SYMBOL: Record<string, string> = { AUD: "A$", USD: "US$", GBP: "£" };

// Format integer minor units in the given ISO currency, e.g. "US$1,284".
export function formatMoney(cents: number, currency = "USD", showCents = false): string {
  const n = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0,
  }).format(cents / 100);
  return `${SYMBOL[currency] ?? "$"}${n}`;
}

export function formatForMarket(cents: number, market: Market, showCents = false): string {
  return formatMoney(cents, MARKETS[market].currency, showCents);
}

export function formatCo2(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)} t`;
  return `${Math.round(kg)} kg`;
}

export function normalizeSearch(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function pct(n: number): string {
  const r = Math.round(n);
  return `${r > 0 ? "+" : ""}${r}%`;
}
