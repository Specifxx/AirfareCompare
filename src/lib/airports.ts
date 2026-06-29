// Curated airport reference data (a real subset; the live build seeds the full
// OurAirports/OpenFlights set). Each airport carries the static inputs our
// differentiators need: `metro` for nearby-airport grouping, `quality` (0-100) for
// the layover score, and `transferUsdCents` for the ground-transfer total cost.

export interface AirportInfo {
  iata: string;
  name: string;
  city: string;
  metro: string; // metro/city code shared by nearby airports (e.g. "LON")
  country: string; // ISO-3166 alpha-2
  lat: number;
  lon: number;
  quality: number; // 0-100 airport experience (connections, lounges, transit)
  transferUsdCents: number; // est. transfer to city centre, USD minor units
  transferNote: string;
}

export const AIRPORTS: AirportInfo[] = [
  // --- London (multi-airport metro) ---
  { iata: "LHR", name: "Heathrow", city: "London", metro: "LON", country: "GB", lat: 51.470, lon: -0.4543, quality: 80, transferUsdCents: 1800, transferNote: "Elizabeth line ~£12" },
  { iata: "LGW", name: "Gatwick", city: "London", metro: "LON", country: "GB", lat: 51.148, lon: -0.1903, quality: 70, transferUsdCents: 2300, transferNote: "Gatwick Express ~£20" },
  { iata: "STN", name: "Stansted", city: "London", metro: "LON", country: "GB", lat: 51.885, lon: 0.235, quality: 58, transferUsdCents: 2600, transferNote: "Stansted Express ~£22" },
  { iata: "LCY", name: "City", city: "London", metro: "LON", country: "GB", lat: 51.505, lon: 0.0552, quality: 74, transferUsdCents: 1000, transferNote: "DLR ~£6" },
  // --- New York (multi-airport metro) ---
  { iata: "JFK", name: "John F. Kennedy", city: "New York", metro: "NYC", country: "US", lat: 40.6413, lon: -73.7781, quality: 62, transferUsdCents: 1300, transferNote: "AirTrain + subway ~$11" },
  { iata: "EWR", name: "Newark Liberty", city: "New York", metro: "NYC", country: "US", lat: 40.6895, lon: -74.1745, quality: 58, transferUsdCents: 1700, transferNote: "AirTrain + NJ Transit ~$16" },
  { iata: "LGA", name: "LaGuardia", city: "New York", metro: "NYC", country: "US", lat: 40.7769, lon: -73.874, quality: 60, transferUsdCents: 1600, transferNote: "Q70 + subway ~$3, taxi ~$40" },
  // --- Tokyo ---
  { iata: "HND", name: "Haneda", city: "Tokyo", metro: "TYO", country: "JP", lat: 35.5494, lon: 139.7798, quality: 93, transferUsdCents: 900, transferNote: "Monorail ~¥500" },
  { iata: "NRT", name: "Narita", city: "Tokyo", metro: "TYO", country: "JP", lat: 35.772, lon: 140.3929, quality: 82, transferUsdCents: 2500, transferNote: "N'EX ~¥3000" },
  // --- Paris ---
  { iata: "CDG", name: "Charles de Gaulle", city: "Paris", metro: "PAR", country: "FR", lat: 49.0097, lon: 2.5479, quality: 73, transferUsdCents: 1300, transferNote: "RER B ~€11" },
  { iata: "ORY", name: "Orly", city: "Paris", metro: "PAR", country: "FR", lat: 48.7233, lon: 2.3794, quality: 68, transferUsdCents: 1500, transferNote: "Orlyval + RER ~€14" },
  // --- Chicago ---
  { iata: "ORD", name: "O'Hare", city: "Chicago", metro: "CHI", country: "US", lat: 41.9742, lon: -87.9073, quality: 68, transferUsdCents: 500, transferNote: "Blue Line ~$5" },
  { iata: "MDW", name: "Midway", city: "Chicago", metro: "CHI", country: "US", lat: 41.7868, lon: -87.7522, quality: 55, transferUsdCents: 500, transferNote: "Orange Line ~$5" },
  // --- Washington ---
  { iata: "IAD", name: "Dulles", city: "Washington", metro: "WAS", country: "US", lat: 38.9531, lon: -77.4565, quality: 64, transferUsdCents: 600, transferNote: "Silver Line ~$6" },
  { iata: "DCA", name: "Reagan National", city: "Washington", metro: "WAS", country: "US", lat: 38.8512, lon: -77.0402, quality: 66, transferUsdCents: 250, transferNote: "Metro ~$2.50" },
  // --- Bangkok ---
  { iata: "BKK", name: "Suvarnabhumi", city: "Bangkok", metro: "BKK", country: "TH", lat: 13.69, lon: 100.7501, quality: 78, transferUsdCents: 150, transferNote: "Airport Rail Link ~฿45" },
  { iata: "DMK", name: "Don Mueang", city: "Bangkok", metro: "BKK", country: "TH", lat: 13.9126, lon: 100.6068, quality: 60, transferUsdCents: 100, transferNote: "Bus/train ~฿35" },
  // --- Australia ---
  { iata: "SYD", name: "Kingsford Smith", city: "Sydney", metro: "SYD", country: "AU", lat: -33.9399, lon: 151.1753, quality: 74, transferUsdCents: 1300, transferNote: "Airport Link ~A$20" },
  { iata: "MEL", name: "Tullamarine", city: "Melbourne", metro: "MEL", country: "AU", lat: -37.6733, lon: 144.8433, quality: 72, transferUsdCents: 1300, transferNote: "SkyBus ~A$23" },
  { iata: "BNE", name: "Brisbane", city: "Brisbane", metro: "BNE", country: "AU", lat: -27.3842, lon: 153.1175, quality: 70, transferUsdCents: 1400, transferNote: "Airtrain ~A$22" },
  { iata: "PER", name: "Perth", city: "Perth", metro: "PER", country: "AU", lat: -31.9385, lon: 115.9672, quality: 66, transferUsdCents: 1000, transferNote: "Airport line ~A$5" },
  { iata: "AKL", name: "Auckland", city: "Auckland", metro: "AKL", country: "NZ", lat: -37.0082, lon: 174.7917, quality: 70, transferUsdCents: 1100, transferNote: "SkyDrive ~NZ$17" },
  // --- Asia hubs ---
  { iata: "SIN", name: "Changi", city: "Singapore", metro: "SIN", country: "SG", lat: 1.3644, lon: 103.9915, quality: 96, transferUsdCents: 200, transferNote: "MRT ~S$2" },
  { iata: "HKG", name: "Hong Kong Intl", city: "Hong Kong", metro: "HKG", country: "HK", lat: 22.308, lon: 113.9185, quality: 88, transferUsdCents: 1400, transferNote: "Airport Express ~HK$110" },
  { iata: "ICN", name: "Incheon", city: "Seoul", metro: "SEL", country: "KR", lat: 37.4602, lon: 126.4407, quality: 92, transferUsdCents: 800, transferNote: "AREX ~₩4150" },
  { iata: "DEL", name: "Indira Gandhi", city: "Delhi", metro: "DEL", country: "IN", lat: 28.5562, lon: 77.1, quality: 74, transferUsdCents: 100, transferNote: "Airport Metro ~₹60" },
  { iata: "BOM", name: "Chhatrapati Shivaji", city: "Mumbai", metro: "BOM", country: "IN", lat: 19.0896, lon: 72.8656, quality: 70, transferUsdCents: 300, transferNote: "Taxi ~₹400" },
  { iata: "PVG", name: "Pudong", city: "Shanghai", metro: "SHA", country: "CN", lat: 31.1443, lon: 121.8083, quality: 80, transferUsdCents: 700, transferNote: "Maglev ~¥50" },
  // --- Middle East hubs ---
  { iata: "DXB", name: "Dubai Intl", city: "Dubai", metro: "DXB", country: "AE", lat: 25.2532, lon: 55.3657, quality: 86, transferUsdCents: 300, transferNote: "Metro ~AED 8" },
  { iata: "DOH", name: "Hamad Intl", city: "Doha", metro: "DOH", country: "QA", lat: 25.2731, lon: 51.608, quality: 92, transferUsdCents: 600, transferNote: "Metro ~QR 2" },
  { iata: "IST", name: "Istanbul", city: "Istanbul", metro: "IST", country: "TR", lat: 41.2753, lon: 28.7519, quality: 82, transferUsdCents: 500, transferNote: "Metro ~₺30" },
  // --- Europe ---
  { iata: "FRA", name: "Frankfurt", city: "Frankfurt", metro: "FRA", country: "DE", lat: 50.0379, lon: 8.5622, quality: 80, transferUsdCents: 600, transferNote: "S-Bahn ~€5" },
  { iata: "AMS", name: "Schiphol", city: "Amsterdam", metro: "AMS", country: "NL", lat: 52.3105, lon: 4.7683, quality: 85, transferUsdCents: 600, transferNote: "Train ~€5" },
  { iata: "MAD", name: "Barajas", city: "Madrid", metro: "MAD", country: "ES", lat: 40.4719, lon: -3.5626, quality: 76, transferUsdCents: 550, transferNote: "Metro ~€5" },
  { iata: "BCN", name: "El Prat", city: "Barcelona", metro: "BCN", country: "ES", lat: 41.2974, lon: 2.0833, quality: 74, transferUsdCents: 550, transferNote: "Aerobús ~€6" },
  { iata: "FCO", name: "Fiumicino", city: "Rome", metro: "ROM", country: "IT", lat: 41.8003, lon: 12.2389, quality: 72, transferUsdCents: 1600, transferNote: "Leonardo Express ~€14" },
  { iata: "MUC", name: "Munich", city: "Munich", metro: "MUC", country: "DE", lat: 48.3538, lon: 11.7861, quality: 84, transferUsdCents: 1300, transferNote: "S-Bahn ~€12" },
  { iata: "ZRH", name: "Zürich", city: "Zürich", metro: "ZRH", country: "CH", lat: 47.4647, lon: 8.5492, quality: 88, transferUsdCents: 800, transferNote: "Train ~CHF 7" },
  { iata: "DUB", name: "Dublin", city: "Dublin", metro: "DUB", country: "IE", lat: 53.4264, lon: -6.2499, quality: 70, transferUsdCents: 900, transferNote: "Airlink ~€8" },
  // --- North America ---
  { iata: "LAX", name: "Los Angeles", city: "Los Angeles", metro: "LAX", country: "US", lat: 33.9416, lon: -118.4085, quality: 60, transferUsdCents: 1000, transferNote: "Metro C/K line ~$1.75" },
  { iata: "SFO", name: "San Francisco", city: "San Francisco", metro: "SFO", country: "US", lat: 37.6213, lon: -122.379, quality: 72, transferUsdCents: 1000, transferNote: "BART ~$10" },
  { iata: "SEA", name: "Seattle–Tacoma", city: "Seattle", metro: "SEA", country: "US", lat: 47.4502, lon: -122.3088, quality: 70, transferUsdCents: 300, transferNote: "Link light rail ~$3" },
  { iata: "BOS", name: "Logan", city: "Boston", metro: "BOS", country: "US", lat: 42.3656, lon: -71.0096, quality: 66, transferUsdCents: 300, transferNote: "Silver Line ~free" },
  { iata: "MIA", name: "Miami", city: "Miami", metro: "MIA", country: "US", lat: 25.7959, lon: -80.287, quality: 64, transferUsdCents: 250, transferNote: "Metrorail ~$2.25" },
  { iata: "DFW", name: "Dallas/Fort Worth", city: "Dallas", metro: "DFW", country: "US", lat: 32.8998, lon: -97.0403, quality: 70, transferUsdCents: 300, transferNote: "TRE/DART ~$2.50" },
  { iata: "DEN", name: "Denver", city: "Denver", metro: "DEN", country: "US", lat: 39.8561, lon: -104.6737, quality: 72, transferUsdCents: 1050, transferNote: "A Line ~$10" },
  { iata: "ATL", name: "Hartsfield–Jackson", city: "Atlanta", metro: "ATL", country: "US", lat: 33.6407, lon: -84.4277, quality: 68, transferUsdCents: 250, transferNote: "MARTA ~$2.50" },
  { iata: "YYZ", name: "Pearson", city: "Toronto", metro: "YTO", country: "CA", lat: 43.6777, lon: -79.6248, quality: 74, transferUsdCents: 950, transferNote: "UP Express ~C$12" },
  { iata: "YVR", name: "Vancouver", city: "Vancouver", metro: "YVR", country: "CA", lat: 49.1947, lon: -123.1792, quality: 80, transferUsdCents: 700, transferNote: "Canada Line ~C$9" },
  // --- Latin America / Africa ---
  { iata: "MEX", name: "Benito Juárez", city: "Mexico City", metro: "MEX", country: "MX", lat: 19.4361, lon: -99.0719, quality: 62, transferUsdCents: 200, transferNote: "Metro ~MX$5" },
  { iata: "GRU", name: "Guarulhos", city: "São Paulo", metro: "SAO", country: "BR", lat: -23.4356, lon: -46.4731, quality: 66, transferUsdCents: 700, transferNote: "Airport bus ~R$5" },
  { iata: "JNB", name: "O. R. Tambo", city: "Johannesburg", metro: "JNB", country: "ZA", lat: -26.1392, lon: 28.246, quality: 68, transferUsdCents: 1000, transferNote: "Gautrain ~R$200" },
];

const BY_IATA = new Map(AIRPORTS.map((a) => [a.iata, a]));
export const airport = (iata: string): AirportInfo | undefined => BY_IATA.get(iata.toUpperCase());

// Metro grouping: all airports that share a `metro` code, plus single airports
// whose own IATA equals a metro query.
const BY_METRO = new Map<string, AirportInfo[]>();
for (const a of AIRPORTS) {
  if (!BY_METRO.has(a.metro)) BY_METRO.set(a.metro, []);
  BY_METRO.get(a.metro)!.push(a);
}
export const METRO_CODES = new Set(BY_METRO.keys());

// Resolve a query (airport IATA or metro code) to its member airports.
export function resolveAirports(code: string): AirportInfo[] {
  const c = code.toUpperCase();
  if (BY_METRO.has(c) && BY_METRO.get(c)!.length > 1) return BY_METRO.get(c)!;
  const a = BY_IATA.get(c);
  if (a) return [a];
  // Fall back to treating it as a metro with a single member.
  return BY_METRO.get(c) ?? [];
}

export function isMetro(code: string): boolean {
  const c = code.toUpperCase();
  return (BY_METRO.get(c)?.length ?? 0) > 1;
}

// A metro's display name (e.g. "London (all airports)").
export function metroLabel(code: string): string {
  const members = BY_METRO.get(code.toUpperCase());
  if (members && members.length > 1) return `${members[0].city} (all airports)`;
  const a = BY_IATA.get(code.toUpperCase());
  return a ? `${a.city} ${a.iata}` : code;
}
