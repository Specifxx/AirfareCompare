// Country / market selection (point-of-sale currency). Pure module (no next/headers)
// so it's safe in both server and client components. Ported from the CompareEmpire
// family pattern; markets are AU / US / GB.

import type { Market } from "./types";

export interface MarketInfo {
  code: Market;
  label: string;
  adjective: string;
  flag: string;
  currency: string; // ISO 4217
  symbol: string;
  locale: string;
}

export const MARKETS: Record<Market, MarketInfo> = {
  AU: { code: "AU", label: "Australia", adjective: "Australian", flag: "🇦🇺", currency: "AUD", symbol: "A$", locale: "en-AU" },
  US: { code: "US", label: "United States", adjective: "US", flag: "🇺🇸", currency: "USD", symbol: "US$", locale: "en-US" },
  GB: { code: "GB", label: "United Kingdom", adjective: "UK", flag: "🇬🇧", currency: "GBP", symbol: "£", locale: "en-GB" },
};

export const MARKET_LIST: MarketInfo[] = [MARKETS.AU, MARKETS.US, MARKETS.GB];
export const DEFAULT_MARKET: Market = "US";
export const MARKET_COOKIE = "market";

const VALID = new Set<Market>(["AU", "US", "GB"]);

export function normalizeMarket(v: string | undefined | null): Market {
  const up = (v ?? "").toUpperCase();
  return VALID.has(up as Market) ? (up as Market) : DEFAULT_MARKET;
}

export function currencyOf(market: Market): string {
  return MARKETS[market].currency;
}

// Relative price level vs USD, used by the synthetic generator so the same route
// looks plausibly different across markets. (Real Amadeus prices arrive native.)
export const FX_FROM_USD: Record<Market, number> = { AU: 1.52, US: 1.0, GB: 0.79 };
