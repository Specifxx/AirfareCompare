import Link from "next/link";
import { getMarket } from "@/lib/get-market";
import { SearchForm } from "@/components/SearchForm";
import { defaultDepartDate, defaultReturnDate } from "@/lib/dates";
import { getDeals } from "@/lib/deals";
import { POPULAR_ROUTES, routeSlug } from "@/lib/routes";
import { airport, metroLabel } from "@/lib/airports";
import { formatForMarket } from "@/lib/format";
import { MARKETS } from "@/lib/country";

export const dynamic = "force-dynamic";

const FEATURES = [
  { t: "True all-in price", d: "Every fare ranked on base + taxes, fees and a checked bag — not a teaser price you can't actually buy.", i: "💳" },
  { t: "Honest price history", d: "A fair-price gauge from real history. No “book now!” pressure, no invented 95%-accurate predictions.", i: "📈" },
  { t: "Layover quality score", d: "We grade every connection — tight gaps, airport changes, overnight waits, airport quality.", i: "🔀" },
  { t: "Nearby airports + transfer", d: "We add the train/taxi into town, so “LGW + £14” can beat “LHR” on the true door-to-door total.", i: "🚆" },
  { t: "Carbon ranking", d: "kg CO₂ per traveller for each itinerary, with a greenest-first sort.", i: "🌿" },
  { t: "Price-drop alerts", d: "Watch a route and we’ll email you when a fare drops unusually far below its typical range.", i: "🔔" },
];

export default async function HomePage() {
  const market = getMarket();
  const info = MARKETS[market];
  const deals = await getDeals(market, 6);

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="animate-fade-up space-y-5">
        <div className="space-y-3 text-center">
          <span className="chip mx-auto">✈️ The honest flight search · prices in {info.currency}</span>
          <h1 className="text-3xl font-bold sm:text-5xl">
            Find the <span className="text-accent">real</span> cheapest flight.
          </h1>
          <p className="mx-auto max-w-2xl text-slate-400">
            Other sites hide bag fees, fake the urgency and bury bad layovers. We rank on the all-in
            total, score every connection, add nearby airports and tell you honestly if the price is good.
          </p>
        </div>
        <SearchForm
          defaults={{
            origin: "JFK", originLabel: "New York JFK",
            destination: "LHR", destinationLabel: "London LHR",
            depart: defaultDepartDate(), return: defaultReturnDate(),
            adults: 1, cabin: "ECONOMY",
          }}
        />
      </section>

      {/* Differentiators */}
      <section>
        <h2 className="mb-4 text-xl font-bold">Why it’s better than the rest</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.t} className="card-surface p-4">
              <div className="mb-2 text-2xl">{f.i}</div>
              <h3 className="font-semibold text-slate-100">{f.t}</h3>
              <p className="mt-1 text-sm text-slate-400">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Deals */}
      <section id="deals">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold">Deals right now</h2>
            <p className="text-sm text-slate-500">Routes trading below their usual all-in price (sample data).</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {deals.map((d) => {
            const o = airport(d.origin); const dd = airport(d.destination);
            return (
              <Link key={`${d.origin}-${d.destination}`} href={`/route/${routeSlug(d.origin, d.destination)}`} className="card-surface group p-4 transition hover:border-brand-500/60">
                <div className="flex items-center justify-between">
                  <div className="font-display text-lg">
                    {d.origin} <span className="text-slate-500">→</span> {d.destination}
                  </div>
                  {d.dropPct < -6 && <span className="chip border-good/40 text-good">{d.dropPct}% vs usual</span>}
                </div>
                <div className="mt-1 text-sm text-slate-400">
                  {o?.city ?? d.origin} to {dd?.city ?? d.destination} · {d.airlineName} · {d.stops === 0 ? "nonstop" : `${d.stops} stop`}
                </div>
                <div className="mt-3 flex items-end justify-between">
                  <span className="text-2xl font-bold text-accent">{formatForMarket(d.cheapestAllInCents, d.market)}</span>
                  <span className="text-sm text-brand-300 group-hover:underline">View route →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular routes */}
      <section>
        <h2 className="mb-4 text-xl font-bold">Popular routes</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {POPULAR_ROUTES.map((r) => (
            <Link key={`${r.origin}-${r.destination}`} href={`/route/${routeSlug(r.origin, r.destination)}`} className="rounded-xl border border-ink-700 bg-ink-850/60 px-3 py-2.5 text-sm text-slate-300 hover:border-brand-500/50 hover:text-white">
              {metroLabel(r.origin).split(" ")[0]} → {metroLabel(r.destination).split(" ")[0]}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
