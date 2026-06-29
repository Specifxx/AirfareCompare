// Search orchestrator — the public data API used by pages. Fans a query out across
// nearby airports (metro grouping), generates offers per pair, merges and ranks.
// This is the seam where live Amadeus plugs in later (see getOffers()).
import type { SearchParams, SearchResult, Offer } from "./types";
import { resolveAirports } from "./airports";
import { generatePairOffers, decodeOfferParams } from "./synthetic";
import { amadeusEnabled, amadeusSearch } from "./amadeus";

function median(nums: number[]): number | null {
  if (!nums.length) return null;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

export async function runSearch(params: SearchParams): Promise<SearchResult> {
  // Live Amadeus path (only when keys are configured); otherwise synthetic.
  if (amadeusEnabled()) {
    const live = await amadeusSearch(params).catch(() => null);
    if (live && live.offers.length) return finalize(params, live.offers, "amadeus");
  }

  const origins = resolveAirports(params.origin).slice(0, 3);
  const dests = resolveAirports(params.destination).slice(0, 3);
  const offers: Offer[] = [];
  for (const o of origins) {
    for (const d of dests) {
      if (o.iata === d.iata || o.metro === d.metro) continue;
      offers.push(...generatePairOffers(params, o, d));
    }
  }
  return finalize(params, offers, "synthetic");
}

function finalize(params: SearchParams, offers: Offer[], source: "synthetic" | "amadeus"): SearchResult {
  offers.sort((a, b) => a.allInCents - b.allInCents);
  const cheapest = offers.length ? offers[0].allInCents : null;
  const medCo2 = median(offers.map((o) => o.co2KgPerPax));
  return { params, offers, source, cheapestAllInCents: cheapest, medianCo2Kg: medCo2 };
}

// Regenerate a single offer from its id (no storage needed — deterministic).
export async function findOffer(id: string): Promise<{ offer: Offer; result: SearchResult } | null> {
  const params = decodeOfferParams(id);
  if (!params) return null;
  const result = await runSearch(params);
  const offer = result.offers.find((o) => o.id === id);
  return offer ? { offer, result } : null;
}
