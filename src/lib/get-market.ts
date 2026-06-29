// Server-only: resolve the visitor's market. Importing next/headers makes this
// module server-only. Resolution order: explicit cookie → Vercel geo header → default.
import { cookies, headers } from "next/headers";
import { MARKET_COOKIE, normalizeMarket, type Market } from "./country";

export function getMarket(): Market {
  const chosen = cookies().get(MARKET_COOKIE)?.value;
  if (chosen) return normalizeMarket(chosen);
  const geo = headers().get("x-vercel-ip-country");
  // Map a couple of obvious geos onto our three markets; everything else → default.
  if (geo === "AU") return "AU";
  if (geo === "GB") return "GB";
  if (geo === "US") return "US";
  return normalizeMarket(undefined);
}
