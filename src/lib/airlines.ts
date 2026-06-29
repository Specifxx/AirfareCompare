// Static airline reference + the checked-bag / seat fee table that powers the
// ALL-IN price (same role as the family's retailers.ts). Fees are USD minor units
// and converted per-market via FX. `includesBag` = a checked bag is in the base
// economy fare (true for most full-service long-haul, false for low-cost carriers).

export interface AirlineInfo {
  iata: string;
  name: string;
  alliance: "OW" | "SA" | "ST" | null; // oneworld / Star / SkyTeam
  region: string; // used by the synthetic generator to pick plausible carriers
  budget: boolean;
  includesBag: boolean;
  bagFeeUsdCents: number; // est. first checked bag when not included
  seatFeeUsdCents: number; // est. standard seat selection
  rating: number; // 0-100 service signal (informational)
}

export const AIRLINES: AirlineInfo[] = [
  // North America
  { iata: "AA", name: "American Airlines", alliance: "OW", region: "NA", budget: false, includesBag: false, bagFeeUsdCents: 4000, seatFeeUsdCents: 1500, rating: 64 },
  { iata: "UA", name: "United Airlines", alliance: "SA", region: "NA", budget: false, includesBag: false, bagFeeUsdCents: 4000, seatFeeUsdCents: 1700, rating: 66 },
  { iata: "DL", name: "Delta Air Lines", alliance: "ST", region: "NA", budget: false, includesBag: false, bagFeeUsdCents: 3500, seatFeeUsdCents: 1600, rating: 74 },
  { iata: "B6", name: "JetBlue", alliance: null, region: "NA", budget: false, includesBag: false, bagFeeUsdCents: 3500, seatFeeUsdCents: 2200, rating: 70 },
  { iata: "WN", name: "Southwest", alliance: null, region: "NA", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 0, rating: 72 },
  { iata: "AC", name: "Air Canada", alliance: "SA", region: "NA", budget: false, includesBag: false, bagFeeUsdCents: 3400, seatFeeUsdCents: 1600, rating: 68 },
  { iata: "NK", name: "Spirit", alliance: null, region: "NA", budget: true, includesBag: false, bagFeeUsdCents: 5500, seatFeeUsdCents: 2400, rating: 38 },
  { iata: "F9", name: "Frontier", alliance: null, region: "NA", budget: true, includesBag: false, bagFeeUsdCents: 5300, seatFeeUsdCents: 2200, rating: 40 },
  // Europe
  { iata: "BA", name: "British Airways", alliance: "OW", region: "EU", budget: false, includesBag: false, bagFeeUsdCents: 3800, seatFeeUsdCents: 1800, rating: 70 },
  { iata: "LH", name: "Lufthansa", alliance: "SA", region: "EU", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 2000, rating: 76 },
  { iata: "AF", name: "Air France", alliance: "ST", region: "EU", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1900, rating: 74 },
  { iata: "KL", name: "KLM", alliance: "ST", region: "EU", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1900, rating: 76 },
  { iata: "IB", name: "Iberia", alliance: "OW", region: "EU", budget: false, includesBag: false, bagFeeUsdCents: 3600, seatFeeUsdCents: 1700, rating: 70 },
  { iata: "VS", name: "Virgin Atlantic", alliance: "ST", region: "EU", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 2100, rating: 78 },
  { iata: "FR", name: "Ryanair", alliance: null, region: "EU", budget: true, includesBag: false, bagFeeUsdCents: 3500, seatFeeUsdCents: 1500, rating: 44 },
  { iata: "U2", name: "easyJet", alliance: null, region: "EU", budget: true, includesBag: false, bagFeeUsdCents: 3200, seatFeeUsdCents: 1400, rating: 52 },
  { iata: "TK", name: "Turkish Airlines", alliance: "SA", region: "EU", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1600, rating: 80 },
  // Middle East
  { iata: "EK", name: "Emirates", alliance: null, region: "ME", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1500, rating: 86 },
  { iata: "QR", name: "Qatar Airways", alliance: "OW", region: "ME", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1500, rating: 90 },
  { iata: "EY", name: "Etihad", alliance: null, region: "ME", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1600, rating: 84 },
  // Asia-Pacific
  { iata: "SQ", name: "Singapore Airlines", alliance: "SA", region: "AP", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1400, rating: 94 },
  { iata: "CX", name: "Cathay Pacific", alliance: "OW", region: "AP", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1500, rating: 84 },
  { iata: "QF", name: "Qantas", alliance: "OW", region: "AP", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1700, rating: 80 },
  { iata: "VA", name: "Virgin Australia", alliance: null, region: "AP", budget: false, includesBag: false, bagFeeUsdCents: 3000, seatFeeUsdCents: 1400, rating: 68 },
  { iata: "JQ", name: "Jetstar", alliance: null, region: "AP", budget: true, includesBag: false, bagFeeUsdCents: 3300, seatFeeUsdCents: 1200, rating: 50 },
  { iata: "NH", name: "ANA", alliance: "SA", region: "AP", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1500, rating: 90 },
  { iata: "JL", name: "Japan Airlines", alliance: "OW", region: "AP", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1500, rating: 90 },
  { iata: "KE", name: "Korean Air", alliance: "ST", region: "AP", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1500, rating: 82 },
  { iata: "AI", name: "Air India", alliance: "SA", region: "AP", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1300, rating: 64 },
  { iata: "TG", name: "Thai Airways", alliance: "SA", region: "AP", budget: false, includesBag: true, bagFeeUsdCents: 0, seatFeeUsdCents: 1300, rating: 76 },
];

const BY_IATA = new Map(AIRLINES.map((a) => [a.iata, a]));
export const airline = (iata: string): AirlineInfo | undefined => BY_IATA.get(iata.toUpperCase());
export const airlineName = (iata: string): string => BY_IATA.get(iata.toUpperCase())?.name ?? iata;

export function airlinesForRegions(regions: string[]): AirlineInfo[] {
  return AIRLINES.filter((a) => regions.includes(a.region));
}
