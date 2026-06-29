// Carbon-footprint estimation. With live Amadeus we read per-segment co2Emissions;
// here (and as the documented fallback) we estimate from great-circle distance ×
// a cabin-class emission factor. Always labelled "estimated" in the UI when derived.
import type { Cabin } from "./types";

// kg CO2 per passenger-km, economy baseline. Premium cabins occupy more space, so
// they carry a larger share of the aircraft's emissions.
const KG_PER_PAX_KM = 0.102;
export const CABIN_CO2_FACTOR: Record<Cabin, number> = {
  ECONOMY: 1,
  PREMIUM_ECONOMY: 1.5,
  BUSINESS: 2.6,
  FIRST: 4,
};

// Short hops are disproportionately dirty (taxi, climb), so add a fixed per-leg LTO.
const LTO_KG = 11;

export function estimateCo2Kg(distanceKm: number, cabin: Cabin, legs = 1): number {
  return Math.round(distanceKm * KG_PER_PAX_KM * CABIN_CO2_FACTOR[cabin] + LTO_KG * legs);
}

export function carbonColor(pctVsMedian: number): string {
  if (pctVsMedian <= -12) return "text-leaf";
  if (pctVsMedian <= 8) return "text-slate-300";
  return "text-warn";
}
