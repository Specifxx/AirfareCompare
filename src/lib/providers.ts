// Outbound booking links. AirfareCompare is metasearch — we display prices and
// deep-link OUT to affiliate partners (Travelpayouts / Aviasales) for booking,
// since self-service ticketing requires accreditation we don't have.
import type { SearchParams, Offer } from "./types";

// Public by design (appears in outbound URLs). Override via env when you have one.
export const TRAVELPAYOUTS_MARKER = process.env.NEXT_PUBLIC_TRAVELPAYOUTS_MARKER ?? "";

const TRIP_CLASS: Record<string, string> = {
  ECONOMY: "0",
  PREMIUM_ECONOMY: "0",
  BUSINESS: "1",
  FIRST: "2",
};

// Build an Aviasales pre-filled search deep link, affiliate-tagged.
export function buildDeepLink(params: SearchParams, validatingAirlineIata?: string): string {
  const u = new URL("https://search.aviasales.com/flights/");
  u.searchParams.set("origin_iata", params.origin.toUpperCase());
  u.searchParams.set("destination_iata", params.destination.toUpperCase());
  u.searchParams.set("depart_date", params.departDate);
  if (params.returnDate) u.searchParams.set("return_date", params.returnDate);
  u.searchParams.set("adults", String(params.adults));
  u.searchParams.set("trip_class", TRIP_CLASS[params.cabin] ?? "0");
  u.searchParams.set("locale", "en");
  u.searchParams.set("one_way", params.returnDate ? "false" : "true");
  if (TRAVELPAYOUTS_MARKER) u.searchParams.set("marker", TRAVELPAYOUTS_MARKER);
  u.searchParams.set(
    "sub_id",
    `${params.market}_${params.origin}${params.destination}${validatingAirlineIata ? "_" + validatingAirlineIata : ""}`
  );
  return u.toString();
}

// Airline-direct fallback (some travellers prefer booking with the carrier).
export function airlineDirectLabel(offer: Offer): string {
  return `Book with ${offer.validatingAirlineName}`;
}
