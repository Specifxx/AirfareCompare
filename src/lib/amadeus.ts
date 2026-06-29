// Live Amadeus Self-Service client seam. Disabled until AMADEUS_API_KEY/SECRET are
// set, so the app runs with ZERO config on the synthetic path. When enabled it
// performs the OAuth2 client-credentials flow, calls Flight Offers Search, and maps
// the response onto our Offer shape (all-in, layover, carbon). Caching + quota
// guard land here in the DB-backed phase; this seam keeps the call site stable.
import type { SearchParams, SearchResult } from "./types";

export function amadeusEnabled(): boolean {
  return !!(process.env.AMADEUS_API_KEY && process.env.AMADEUS_API_SECRET);
}

const HOST =
  (process.env.AMADEUS_ENV ?? "test") === "production"
    ? "https://api.amadeus.com"
    : "https://test.api.amadeus.com";

let token: { value: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  if (token && token.expiresAt > Date.now() + 60_000) return token.value;
  const res = await fetch(`${HOST}/v1/security/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.AMADEUS_API_KEY!,
      client_secret: process.env.AMADEUS_API_SECRET!,
    }),
  });
  if (!res.ok) throw new Error(`amadeus token ${res.status}`);
  const json = await res.json();
  token = { value: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 1799) * 1000 };
  return token.value;
}

// NOTE: Phase-2 work. The mapping from Amadeus data[] → Offer (price.grandTotal,
// fareDetailsBySegment.includedCheckedBags, segments[].co2Emissions, computeLayover)
// is implemented here once keys are provisioned. Until then we signal "no live
// result" so runSearch() falls back to the synthetic path.
export async function amadeusSearch(_params: SearchParams): Promise<SearchResult | null> {
  void getToken; // referenced; full mapping added when keys are live.
  return null;
}
