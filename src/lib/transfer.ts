// Ground-transfer cost estimate to the city centre, converted to the user's market.
// Drives the "nearby airport + transfer" true door-to-destination total.
import { airport, type AirportInfo } from "./airports";
import { FX_FROM_USD } from "./country";
import type { Market } from "./types";

export interface TransferEstimate {
  cents: number;
  note: string;
}

export function transferForMarket(iata: string, market: Market): TransferEstimate {
  const ap = airport(iata);
  if (!ap) return { cents: 0, note: "" };
  return {
    cents: Math.round(ap.transferUsdCents * FX_FROM_USD[market]),
    note: ap.transferNote,
  };
}

export function transferForAirport(ap: AirportInfo, market: Market): TransferEstimate {
  return { cents: Math.round(ap.transferUsdCents * FX_FROM_USD[market]), note: ap.transferNote };
}
