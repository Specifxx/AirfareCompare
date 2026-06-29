// Curated popular routes (use real airport/metro codes from airports.ts). Powers
// the home page, the deals feed and the /route/[slug] SEO pages.
export interface PopularRoute {
  origin: string;
  destination: string;
}

export const POPULAR_ROUTES: PopularRoute[] = [
  { origin: "JFK", destination: "LHR" },
  { origin: "LAX", destination: "HND" },
  { origin: "SFO", destination: "SIN" },
  { origin: "SYD", destination: "LAX" },
  { origin: "MEL", destination: "LHR" },
  { origin: "LHR", destination: "JFK" },
  { origin: "SIN", destination: "LHR" },
  { origin: "DXB", destination: "JFK" },
  { origin: "ORD", destination: "CDG" },
  { origin: "BKK", destination: "SYD" },
  { origin: "HKG", destination: "SFO" },
  { origin: "MAD", destination: "MEX" },
  { origin: "BOS", destination: "DUB" },
  { origin: "YYZ", destination: "LHR" },
  { origin: "ICN", destination: "LAX" },
  { origin: "DEL", destination: "DXB" },
];

export function routeSlug(origin: string, destination: string): string {
  return `${origin}-${destination}`.toLowerCase();
}

export function parseRouteSlug(slug: string): { origin: string; destination: string } | null {
  const m = slug.toUpperCase().match(/^([A-Z]{3})-([A-Z]{3})$/);
  if (!m) return null;
  return { origin: m[1], destination: m[2] };
}
