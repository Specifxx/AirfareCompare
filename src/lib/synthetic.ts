// Deterministic synthetic flight-offer generator. This is the zero-config data path:
// with no AMADEUS_* keys, the whole site renders from real airports/airlines and
// plausible, fully-deterministic fares (same search → same offers, always), so the
// offer detail page can regenerate any offer from its id with no storage. When live
// Amadeus keys are added, src/lib/amadeus.ts takes over and this becomes the fallback.
import type { SearchParams, Offer, Segment, Cabin } from "./types";
import { AIRPORTS, airport, type AirportInfo } from "./airports";
import { AIRLINES, airlinesForRegions, type AirlineInfo } from "./airlines";
import { FX_FROM_USD, currencyOf } from "./country";
import { CABIN_CO2_FACTOR } from "./carbon";
import { computeLayover } from "./layover";
import { buildDeepLink } from "./providers";
import { seededRng, haversineKm, addMinutes, addDays, minutesBetween, between, clamp } from "./util";

export const CABIN_PRICE_MULT: Record<Cabin, number> = {
  ECONOMY: 1,
  PREMIUM_ECONOMY: 1.85,
  BUSINESS: 3.7,
  FIRST: 6.8,
};

const HUBS = ["LHR", "CDG", "AMS", "FRA", "IST", "DXB", "DOH", "SIN", "HKG", "ICN", "HND", "NRT", "LAX", "JFK", "ORD", "DFW", "ATL", "SYD", "BKK", "MAD"];

function regionForCountry(cc: string): string {
  if (["US", "CA", "MX"].includes(cc)) return "NA";
  if (["AE", "QA"].includes(cc)) return "ME";
  if (["JP", "SG", "HK", "KR", "IN", "CN", "TH", "AU", "NZ"].includes(cc)) return "AP";
  return "EU";
}

const KG_PER_PAX_KM = 0.102;
const flightTimeMin = (km: number) => Math.round(35 + km / 13.3);
const segCo2 = (km: number, cabin: Cabin) => Math.round(km * KG_PER_PAX_KM * CABIN_CO2_FACTOR[cabin] + 11);

export function baseFareUsdCents(km: number): number {
  return Math.max(3500, Math.round(6000 + km * 7));
}

function weightedStops(r: () => number, km: number): number {
  const table: [number, number, number][] =
    km <= 1200 ? [[0.7, 0, 0], [0.3, 1, 0], [0, 2, 0]]
      : km <= 5000 ? [[0.55, 0, 0], [0.4, 1, 0], [0.05, 2, 0]]
      : km <= 9000 ? [[0.4, 0, 0], [0.5, 1, 0], [0.1, 2, 0]]
      : [[0.2, 0, 0], [0.55, 1, 0], [0.25, 2, 0]];
  const x = r();
  let acc = 0;
  for (const [p, s] of table) { acc += p; if (x <= acc) return s; }
  return 1;
}

function pickHubs(o: AirportInfo, d: AirportInfo, r: () => number, n: number): AirportInfo[] {
  const direct = haversineKm(o, d);
  const cands = HUBS
    .map((h) => airport(h))
    .filter((h): h is AirportInfo => !!h && h.metro !== o.metro && h.metro !== d.metro)
    .map((h) => ({ h, detour: haversineKm(o, h) + haversineKm(h, d) - direct }))
    .sort((a, b) => a.detour - b.detour)
    .slice(0, 6);
  if (cands.length === 0) return [];
  const chosen: AirportInfo[] = [];
  const pool = [...cands];
  for (let i = 0; i < n && pool.length; i++) {
    const idx = Math.floor(r() * Math.min(pool.length, 4));
    chosen.push(pool.splice(idx, 1)[0].h);
  }
  // Order the two-stop hubs so the first is nearer the origin.
  chosen.sort((a, b) => haversineKm(o, a) - haversineKm(o, b));
  return chosen;
}

function carriersFor(o: AirportInfo, d: AirportInfo, km: number): AirlineInfo[] {
  const regions = new Set([regionForCountry(o.country), regionForCountry(d.country)]);
  if (km > 6000) regions.add("ME");
  const list = airlinesForRegions([...regions]);
  return list.length ? list : AIRLINES;
}

function buildSegments(
  o: AirportInfo, d: AirportInfo, hubs: AirportInfo[], departAt: string, carrier: AirlineInfo, cabin: Cabin, r: () => number
): Segment[] {
  const stops = [o, ...hubs, d];
  const segs: Segment[] = [];
  let cursor = departAt;
  let flightNo = 100 + Math.floor(r() * 8800);
  for (let i = 0; i < stops.length - 1; i++) {
    const from = stops[i];
    const to = stops[i + 1];
    const dist = haversineKm(from, to);
    const dur = flightTimeMin(dist) + Math.round(between(r, -8, 12));
    const dep = cursor;
    const arr = addMinutes(dep, dur);
    segs.push({
      from: from.iata,
      to: to.iata,
      departAt: dep,
      arriveAt: arr,
      carrierCode: carrier.iata,
      carrierName: carrier.name,
      flightNumber: `${carrier.iata}${flightNo}`,
      aircraft: dist > 6500 ? "Boeing 777" : dist > 3500 ? "Airbus A350" : dist > 1500 ? "Boeing 737" : "Airbus A320",
      durationMin: dur,
      co2Kg: segCo2(dist, cabin),
    });
    flightNo += 1 + Math.floor(r() * 60);
    if (i < stops.length - 2) {
      // Layover before the next segment.
      const long = dist > 5000 || r() < 0.18;
      const layover = Math.round(between(r, long ? 90 : 55, long ? 360 : 170));
      cursor = addMinutes(arr, layover);
    }
  }
  return segs;
}

export function encodeOfferId(p: SearchParams, oIata: string, dIata: string, idx: number): string {
  const raw = [p.origin, p.destination, p.departDate, p.returnDate ?? "", p.cabin, p.adults, p.market, `${oIata}-${dIata}-${idx}`].join("|");
  return Buffer.from(raw, "utf8").toString("base64url");
}

export function decodeOfferParams(id: string): SearchParams | null {
  try {
    const raw = Buffer.from(id, "base64url").toString("utf8");
    const [origin, destination, departDate, returnDate, cabin, adults, market] = raw.split("|");
    if (!origin || !destination || !departDate) return null;
    return {
      origin, destination, departDate,
      returnDate: returnDate || null,
      cabin: cabin as Cabin,
      adults: Number(adults) || 1,
      market: (market as SearchParams["market"]) || "US",
    };
  } catch {
    return null;
  }
}

// Generate the offers for one concrete origin→dest airport pair.
export function generatePairOffers(p: SearchParams, o: AirportInfo, d: AirportInfo): Offer[] {
  const currency = currencyOf(p.market);
  const fx = FX_FROM_USD[p.market];
  const direct = haversineKm(o, d);
  const baseUsd = baseFareUsdCents(direct);
  const count = 7 + Math.floor(seededRng(o.iata, d.iata, p.departDate, "n")() * 6);
  const roundTrip = !!p.returnDate;
  const offers: Offer[] = [];

  for (let i = 0; i < count; i++) {
    const r = seededRng(o.iata, d.iata, p.departDate, p.cabin, p.market, i);
    const stops = weightedStops(r, direct);
    const carriers = carriersFor(o, d, direct);
    const carrier = carriers[Math.floor(r() * carriers.length)];
    const hubs = stops > 0 ? pickHubs(o, d, r, stops) : [];
    // If we couldn't find hubs, fall back to nonstop.
    const realStops = hubs.length;

    const depHour = Math.floor(between(r, 6, 22));
    const depMin = [0, 15, 30, 45][Math.floor(r() * 4)];
    const departAt = `${p.departDate}T${String(depHour).padStart(2, "0")}:${String(depMin).padStart(2, "0")}`;
    const segmentsOut = buildSegments(o, d, hubs, departAt, carrier, p.cabin, r);

    let segmentsRet: Segment[] = [];
    if (roundTrip && p.returnDate) {
      const rHour = Math.floor(between(r, 6, 22));
      const rMin = [0, 15, 30, 45][Math.floor(r() * 4)];
      const retDepart = `${p.returnDate}T${String(rHour).padStart(2, "0")}:${String(rMin).padStart(2, "0")}`;
      const retHubs = [...hubs].reverse();
      segmentsRet = buildSegments(d, o, retHubs, retDepart, carrier, p.cabin, r);
    }

    // --- Price ---
    const stopFactor = realStops === 0 ? 1.08 : realStops === 1 ? 0.97 : 0.9;
    const spread = between(r, 0.82, 1.4);
    const tripMult = roundTrip ? 1.9 : 1;
    const grandUsd = baseUsd * CABIN_PRICE_MULT[p.cabin] * stopFactor * spread * tripMult;
    const grandTotalCents = Math.round(grandUsd * fx);
    const taxesCents = Math.round(grandTotalCents * between(r, 0.14, 0.22));
    const feesCents = Math.round(grandTotalCents * between(r, 0.01, 0.03));
    const baseCents = Math.max(1000, grandTotalCents - taxesCents - feesCents);

    const includedBags = carrier.includesBag ? (p.cabin === "ECONOMY" ? 1 : 2) : p.cabin === "ECONOMY" ? 0 : 1;
    const bagFeeCents = includedBags > 0 ? 0 : Math.round(carrier.bagFeeUsdCents * fx);
    const seatFeeCents = Math.round(carrier.seatFeeUsdCents * fx);
    const allInCents = grandTotalCents + bagFeeCents;

    const co2KgPerPax = segmentsOut.reduce((s, seg) => s + seg.co2Kg, 0);
    const layover = computeLayover(segmentsOut);
    const totalDurationMin = minutesBetween(segmentsOut[0].departAt, segmentsOut[segmentsOut.length - 1].arriveAt);

    offers.push({
      id: encodeOfferId(p, o.iata, d.iata, i),
      market: p.market,
      currency,
      validatingAirline: carrier.iata,
      validatingAirlineName: carrier.name,
      segmentsOut,
      segmentsRet,
      baseCents,
      taxesCents,
      feesCents,
      grandTotalCents,
      includedBags,
      bagFeeCents,
      seatFeeCents,
      allInCents,
      stops: realStops,
      totalDurationMin,
      layover,
      co2KgPerPax,
      co2Estimated: true,
      deepLinkUrl: buildDeepLink({ ...p, origin: o.iata, destination: d.iata }, carrier.iata),
      source: "synthetic",
    });
  }
  return offers;
}

export { clamp };
