import type { Metadata } from "next";
import { getMarket } from "@/lib/get-market";
import { runSearch } from "@/lib/search";
import { SearchForm } from "@/components/SearchForm";
import { ResultsClient } from "@/components/ResultsClient";
import { resolveAirports, metroLabel, airport } from "@/lib/airports";
import { airlineName } from "@/lib/airlines";
import { transferForMarket } from "@/lib/transfer";
import { defaultDepartDate } from "@/lib/dates";
import type { Cabin, Market, SearchParams } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_CABINS = new Set(["ECONOMY", "PREMIUM_ECONOMY", "BUSINESS", "FIRST"]);

function parse(sp: Record<string, string | string[] | undefined>, market: Market): SearchParams | null {
  const get = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined));
  const origin = get("origin")?.toUpperCase();
  const destination = get("destination")?.toUpperCase();
  const departDate = get("depart");
  if (!origin || !destination || !departDate) return null;
  const cabin = (get("cabin") ?? "ECONOMY").toUpperCase();
  return {
    origin,
    destination,
    departDate,
    returnDate: get("return") || null,
    adults: Math.max(1, Math.min(9, Number(get("adults")) || 1)),
    cabin: (VALID_CABINS.has(cabin) ? cabin : "ECONOMY") as Cabin,
    market,
  };
}

export function generateMetadata({ searchParams }: { searchParams: Record<string, string | undefined> }): Metadata {
  const o = searchParams.origin?.toUpperCase();
  const d = searchParams.destination?.toUpperCase();
  return { title: o && d ? `${o} → ${d} flights` : "Search flights" };
}

export default async function SearchPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const market = getMarket();
  const params = parse(searchParams, market);

  if (!params) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold">Search flights</h1>
        <SearchForm defaults={{ origin: "JFK", originLabel: "New York JFK", destination: "LHR", destinationLabel: "London LHR", depart: defaultDepartDate(), adults: 1, cabin: "ECONOMY" }} />
      </div>
    );
  }

  const result = await runSearch(params);
  const offers = result.offers.slice(0, 80);

  // Transfer estimates for every arrival airport in the result set.
  const transferMap: Record<string, { cents: number; note: string }> = {};
  for (const o of offers) {
    const arr = o.segmentsOut[o.segmentsOut.length - 1].to;
    if (!transferMap[arr]) transferMap[arr] = transferForMarket(arr, market);
  }

  // Airlines present, for the filter.
  const airlineCodes = Array.from(new Set(offers.map((o) => o.validatingAirline)));
  const airlinesPresent = airlineCodes.map((c) => ({ code: c, name: airlineName(c) })).sort((a, b) => a.name.localeCompare(b.name));

  const metroExpanded = resolveAirports(params.origin).length > 1 || resolveAirports(params.destination).length > 1;
  const originLabel = metroLabel(params.origin);
  const destLabel = metroLabel(params.destination);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">
          {airport(params.origin)?.city ?? params.origin} → {airport(params.destination)?.city ?? params.destination}
          <span className="ml-2 align-middle text-sm font-normal text-slate-500">{params.departDate}{params.returnDate ? ` – ${params.returnDate}` : ""} · {params.adults} pax · {params.cabin.replace("_", " ").toLowerCase()}</span>
        </h1>
        {result.source === "synthetic" && (
          <p className="mt-1 text-xs text-warn">⚠ Sample data — realistic but not live. Add Amadeus API keys to switch on live fares.</p>
        )}
      </div>

      <details className="card-surface p-4">
        <summary className="cursor-pointer text-sm font-semibold text-slate-300">Edit search</summary>
        <div className="mt-3">
          <SearchForm
            compact
            defaults={{
              origin: params.origin, originLabel, destination: params.destination, destinationLabel: destLabel,
              depart: params.departDate, return: params.returnDate ?? undefined, adults: params.adults, cabin: params.cabin,
            }}
          />
        </div>
      </details>

      {offers.length === 0 ? (
        <div className="card-surface p-8 text-center text-slate-400">
          No flights found for this route in our preview catalogue. Try major hubs like JFK, LHR, SYD, SIN, DXB, LAX.
        </div>
      ) : (
        <ResultsClient offers={offers} params={params} medianCo2={result.medianCo2Kg} transferMap={transferMap} airlinesPresent={airlinesPresent} metroExpanded={metroExpanded} />
      )}
    </div>
  );
}
