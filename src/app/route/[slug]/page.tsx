import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { parseRouteSlug } from "@/lib/routes";
import { resolveAirports, airport } from "@/lib/airports";
import { getMarket } from "@/lib/get-market";
import { generatePairOffers } from "@/lib/synthetic";
import { generateHistory, fairPrice, bucketCopy } from "@/lib/fair-price";
import { FairPriceGauge } from "@/components/FairPriceGauge";
import { formatForMarket } from "@/lib/format";
import { todayYmd, addDaysYmd } from "@/lib/dates";
import { fmtDayMon } from "@/lib/util";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const r = parseRouteSlug(params.slug);
  if (!r) return { title: "Route" };
  return { title: `${r.origin} → ${r.destination} flight prices`, description: `Price history, a fair-price gauge and the cheapest upcoming dates for ${r.origin} → ${r.destination}, with honest all-in pricing.` };
}

export default function RoutePage({ params }: { params: { slug: string } }) {
  const r = parseRouteSlug(params.slug);
  if (!r) notFound();
  const oA = resolveAirports(r.origin)[0];
  const dA = resolveAirports(r.destination)[0];
  if (!oA || !dA) notFound();
  const market = getMarket();

  // Price calendar — cheapest all-in per day for the next ~45 days.
  const today = todayYmd();
  const cal: { day: string; cents: number }[] = [];
  for (let i = 2; i <= 46; i++) {
    const day = addDaysYmd(today, i);
    const offers = generatePairOffers({ origin: oA.iata, destination: dA.iata, departDate: day, returnDate: null, adults: 1, cabin: "ECONOMY", market }, oA, dA);
    const min = offers.reduce((m, o) => Math.min(m, o.allInCents), Infinity);
    cal.push({ day, cents: isFinite(min) ? min : 0 });
  }
  const prices = cal.map((c) => c.cents).filter(Boolean);
  const lo = Math.min(...prices), hi = Math.max(...prices);
  const cheapest = cal.reduce((a, b) => (b.cents && b.cents < a.cents ? b : a), cal[0]);

  const history = generateHistory(oA.iata, dA.iata, market, "ECONOMY");
  const fp = fairPrice(cheapest.cents, history);

  // Sparkline points.
  const W = 560, H = 60;
  const hv = history.map((h) => h.cents);
  const hmin = Math.min(...hv), hmax = Math.max(...hv);
  const pts = history.map((h, i) => {
    const x = (i / (history.length - 1)) * W;
    const y = H - ((h.cents - hmin) / Math.max(1, hmax - hmin)) * (H - 6) - 3;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  const cellClass = (c: number) => {
    if (!c) return "bg-ink-800 text-slate-600";
    const t = (c - lo) / Math.max(1, hi - lo);
    if (t < 0.25) return "bg-good/20 text-good border-good/30";
    if (t < 0.5) return "bg-accent/10 text-accent border-accent/20";
    if (t < 0.75) return "bg-warn/10 text-warn border-warn/20";
    return "bg-bad/10 text-bad border-bad/20";
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      { "@type": "Question", name: `What's the cheapest price for ${r.origin} to ${r.destination}?`, acceptedAnswer: { "@type": "Answer", text: `The cheapest upcoming all-in fare we found is ${formatForMarket(cheapest.cents, market)} on ${cheapest.day}. Prices shown are the true all-in total including taxes and a checked bag.` } },
      { "@type": "Question", name: `Is ${r.origin} to ${r.destination} cheaper if I'm flexible?`, acceptedAnswer: { "@type": "Answer", text: `Yes — our price calendar shows day-by-day variation across the next six weeks, and the fair-price gauge tells you honestly whether today's price is low, typical or high versus recent history.` } },
    ],
  };

  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div>
        <h1 className="font-display text-2xl font-bold">{oA.city} ({oA.iata}) → {dA.city} ({dA.iata})</h1>
        <p className="text-sm text-slate-500">Honest all-in prices, history and the cheapest upcoming dates. Sample data preview.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <div className="card-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Cheapest dates (next 6 weeks)</h2>
              <Link href={`/search?origin=${oA.iata}&destination=${dA.iata}&depart=${cheapest.day}`} className="text-sm text-brand-300 hover:underline">Search this route →</Link>
            </div>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
              {cal.map((c) => (
                <Link key={c.day} href={`/search?origin=${oA.iata}&destination=${dA.iata}&depart=${c.day}`} className={`rounded-lg border border-transparent p-1.5 text-center transition hover:brightness-125 ${cellClass(c.cents)}`}>
                  <div className="text-[10px] opacity-70">{fmtDayMon(c.day)}</div>
                  <div className="text-xs font-semibold">{c.cents ? formatForMarket(c.cents, market) : "—"}</div>
                </Link>
              ))}
            </div>
          </div>

          <div className="card-surface p-4">
            <h2 className="mb-2 font-semibold">Price history (90 days)</h2>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none" height={70}>
              <polyline points={pts} fill="none" stroke="#38d0f8" strokeWidth="1.5" />
            </svg>
            <div className="mt-1 flex justify-between text-[11px] text-slate-500">
              <span>90 days ago</span><span>today</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card-surface p-4">
            <div className="text-xs text-slate-500">Cheapest upcoming all-in</div>
            <div className="text-3xl font-bold text-accent">{formatForMarket(cheapest.cents, market)}</div>
            <div className="text-sm text-slate-400">on {cheapest.day}</div>
            {fp && <div className={`mt-1 text-sm font-semibold ${bucketCopy(fp.bucket).color}`}>{bucketCopy(fp.bucket).label}</div>}
          </div>
          {fp && <FairPriceGauge fp={fp} currentCents={cheapest.cents} market={market} />}
        </div>
      </div>
    </div>
  );
}
