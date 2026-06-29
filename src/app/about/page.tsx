import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Why AirfareCompare" };

const POINTS = [
  { t: "We rank on the all-in price", d: "Base fare plus taxes, fees and a checked bag — the number you'll actually pay. No teaser fares you can't buy." },
  { t: "We're honest about price", d: "A simple gauge of where today's price sits versus recent history. No fake 95%-accurate predictions, no countdown timers." },
  { t: "We score your layovers", d: "Tight connections, airport changes, overnight waits and the quality of the connecting airport — graded 0–100." },
  { t: "We add nearby airports + the ride into town", d: "So the true door-to-door total wins, even when a slightly pricier ticket lands you somewhere cheaper to reach." },
  { t: "We rank carbon", d: "kg CO₂ per traveller on every itinerary, with a greenest-first sort." },
  { t: "We make money only when you save", d: "We're a pure metasearch — we link you out to book and never add fees. Our incentive is aligned with yours." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-3xl font-bold">Flight search, without the dark patterns.</h1>
      <p className="text-slate-400">
        Google Flights, Skyscanner, Kayak and Kiwi all hide the same thing: the real price. Bag fees appear at
        checkout, “price drop” claims are unverifiable, and a brutal 50-minute connection looks identical to a
        comfortable one. AirfareCompare is built to fix exactly that.
      </p>
      <div className="space-y-3">
        {POINTS.map((p) => (
          <div key={p.t} className="card-surface p-4">
            <h2 className="font-semibold text-slate-100">{p.t}</h2>
            <p className="mt-1 text-sm text-slate-400">{p.d}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-600">
        This preview runs on realistic sample data so the experience is fully clickable without API keys. Live fares
        come from the Amadeus API once keys are configured; the comparison logic is identical.
      </p>
      <Link href="/" className="btn-primary">Try a search →</Link>
    </div>
  );
}
