// "Today's deals" / price-drop feed — the visible surface of the mistake-fare/alert
// engine. For each popular route it compares the current cheapest all-in against the
// synthesised history median; routes trading well below median surface as deals.
import type { Market } from "./types";
import { POPULAR_ROUTES } from "./routes";
import { runSearch } from "./search";
import { generateHistory, fairPrice } from "./fair-price";
import { defaultDepartDate } from "./dates";

export interface Deal {
  origin: string;
  destination: string;
  departDate: string;
  cheapestAllInCents: number;
  currency: string;
  market: Market;
  dropPct: number; // negative = below median
  airline: string;
  airlineName: string;
  stops: number;
}

export async function getDeals(market: Market, limit = 6): Promise<Deal[]> {
  const departDate = defaultDepartDate();
  const deals: Deal[] = [];
  for (const route of POPULAR_ROUTES) {
    const result = await runSearch({
      origin: route.origin,
      destination: route.destination,
      departDate,
      returnDate: null,
      adults: 1,
      cabin: "ECONOMY",
      market,
    });
    const best = result.offers[0];
    if (!best) continue;
    // Use the concrete pair the cheapest offer flies for the history baseline.
    const oIata = best.segmentsOut[0].from;
    const dIata = best.segmentsOut[best.segmentsOut.length - 1].to;
    const fp = fairPrice(best.allInCents, generateHistory(oIata, dIata, market, "ECONOMY"));
    const dropPct = fp ? fp.deltaPctVsMedian : 0;
    deals.push({
      origin: route.origin,
      destination: route.destination,
      departDate,
      cheapestAllInCents: best.allInCents,
      currency: best.currency,
      market,
      dropPct,
      airline: best.validatingAirline,
      airlineName: best.validatingAirlineName,
      stops: best.stops,
    });
  }
  // Best bargains first (largest drop below median).
  deals.sort((a, b) => a.dropPct - b.dropPct);
  return deals.slice(0, limit);
}
