// Honest price history + "fair price" gauge. With the DB-backed phase this reads
// accumulated PriceHistory snapshots; here we synthesise a deterministic ~90-day
// series per route+market so the gauge renders in the preview. The gauge is a plain
// percentile of the current price vs that distribution — NO prediction or accuracy
// claims. Hidden by the UI when there isn't enough history.
import type { Market, Cabin } from "./types";
import { airport } from "./airports";
import { FX_FROM_USD } from "./country";
import { baseFareUsdCents, CABIN_PRICE_MULT } from "./synthetic";
import { haversineKm, seededRng, between } from "./util";

export interface PriceHistoryPoint {
  dayAgo: number; // 0 = today
  cents: number;
}

export interface FairPrice {
  n: number;
  median: number;
  p25: number;
  p75: number;
  min: number;
  max: number;
  percentile: number; // 0-100, where the current price sits
  bucket: "low" | "normal" | "high";
  deltaPctVsMedian: number;
}

// Deterministic daily-lowest series for a concrete airport pair.
export function generateHistory(oIata: string, dIata: string, market: Market, cabin: Cabin, days = 90): PriceHistoryPoint[] {
  const o = airport(oIata);
  const d = airport(dIata);
  if (!o || !d) return [];
  const dist = haversineKm(o, d);
  const fx = FX_FROM_USD[market];
  const mean = baseFareUsdCents(dist) * 1.18 * CABIN_PRICE_MULT[cabin] * fx;
  const out: PriceHistoryPoint[] = [];
  for (let dayAgo = days; dayAgo >= 0; dayAgo--) {
    const r = seededRng(oIata, dIata, market, cabin, dayAgo);
    const seasonal = 1 + 0.12 * Math.sin((dayAgo / days) * Math.PI * 2 + dist);
    const noise = between(r, 0.84, 1.2);
    const dip = r() < 0.08 ? between(r, 0.7, 0.85) : 1; // occasional sale day
    out.push({ dayAgo, cents: Math.round(mean * seasonal * noise * dip) });
  }
  return out;
}

export function fairPrice(currentCents: number, history: PriceHistoryPoint[]): FairPrice | null {
  const vals = history.map((h) => h.cents).sort((a, b) => a - b);
  const n = vals.length;
  if (n < 10) return null;
  const q = (p: number) => vals[Math.min(n - 1, Math.floor(p * n))];
  const median = q(0.5);
  const below = vals.filter((v) => v <= currentCents).length;
  const percentile = Math.round((below / n) * 100);
  const bucket: FairPrice["bucket"] = percentile <= 30 ? "low" : percentile <= 70 ? "normal" : "high";
  return {
    n,
    median,
    p25: q(0.25),
    p75: q(0.75),
    min: vals[0],
    max: vals[n - 1],
    percentile,
    bucket,
    deltaPctVsMedian: Math.round(((currentCents - median) / median) * 100),
  };
}

export function bucketCopy(bucket: FairPrice["bucket"]): { label: string; color: string; note: string } {
  switch (bucket) {
    case "low":
      return { label: "Good price", color: "text-good", note: "below what we've typically seen on this route lately" };
    case "high":
      return { label: "Pricey", color: "text-bad", note: "above the typical range — waiting may pay off" };
    default:
      return { label: "Typical price", color: "text-warn", note: "in line with what we've seen recently" };
  }
}
