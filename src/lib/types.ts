// Core domain types for AirfareCompare. All money is integer minor units (cents/
// pence) in the offer's own `currency`, following the CompareEmpire convention.

export type Market = "AU" | "US" | "GB";
export type Cabin = "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST";

export interface SearchParams {
  origin: string; // IATA airport OR metro code (e.g. "LON")
  destination: string;
  departDate: string; // YYYY-MM-DD
  returnDate?: string | null;
  adults: number;
  cabin: Cabin;
  market: Market;
}

export interface Segment {
  from: string; // IATA
  to: string;
  departAt: string; // ISO-ish local datetime
  arriveAt: string;
  carrierCode: string;
  carrierName: string;
  flightNumber: string;
  aircraft: string;
  durationMin: number;
  co2Kg: number;
}

export interface LayoverLeg {
  airport: string;
  minutes: number;
  overnight: boolean;
  airportChange: boolean;
}

export interface LayoverResult {
  score: number; // 0-100, higher is better
  label: string; // "Excellent" | "Good" | "Tight" | "Rough"
  reasons: string[];
  legs: LayoverLeg[];
}

export interface Offer {
  id: string; // deterministic, encodes the search + offer index
  market: Market;
  currency: string;
  validatingAirline: string; // IATA
  validatingAirlineName: string;
  segmentsOut: Segment[];
  segmentsRet: Segment[]; // empty for one-way
  // Price breakdown (minor units)
  baseCents: number;
  taxesCents: number;
  feesCents: number;
  grandTotalCents: number; // base + taxes + fees (Amadeus grandTotal analogue)
  // All-in
  includedBags: number;
  bagFeeCents: number; // estimated, when no bag included
  seatFeeCents: number; // estimated optional seat
  allInCents: number; // grandTotal + bagFee (+ seat when toggled)
  // Derived feature signals
  stops: number; // max stops across out/return
  totalDurationMin: number;
  layover: LayoverResult;
  co2KgPerPax: number;
  co2Estimated: boolean;
  // Booking
  deepLinkUrl: string;
  source: "synthetic" | "amadeus";
}

export interface SearchResult {
  params: SearchParams;
  offers: Offer[];
  source: "synthetic" | "amadeus";
  // Convenience aggregates for the UI
  cheapestAllInCents: number | null;
  medianCo2Kg: number | null;
}
