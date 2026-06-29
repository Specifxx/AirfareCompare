"use client";
import { useState } from "react";
import { AirportInput } from "./AirportInput";

const CABINS = [
  { value: "ECONOMY", label: "Economy" },
  { value: "PREMIUM_ECONOMY", label: "Premium" },
  { value: "BUSINESS", label: "Business" },
  { value: "FIRST", label: "First" },
];

export function SearchForm({
  defaults,
  compact = false,
}: {
  defaults: { origin?: string; originLabel?: string; destination?: string; destinationLabel?: string; depart: string; return?: string; adults?: number; cabin?: string };
  compact?: boolean;
}) {
  const [roundTrip, setRoundTrip] = useState(!!defaults.return);

  return (
    <form action="/search" method="get" className={`card-surface p-4 sm:p-5 ${compact ? "" : "shadow-glow"}`}>
      <div className="mb-3 flex items-center gap-2 text-sm">
        <button type="button" onClick={() => setRoundTrip(true)} className={`rounded-full px-3 py-1 ${roundTrip ? "bg-brand-600 text-white" : "text-slate-400 hover:text-slate-200"}`}>Round trip</button>
        <button type="button" onClick={() => setRoundTrip(false)} className={`rounded-full px-3 py-1 ${!roundTrip ? "bg-brand-600 text-white" : "text-slate-400 hover:text-slate-200"}`}>One way</button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <AirportInput name="origin" label="From" placeholder="City or airport" defaultCode={defaults.origin} defaultLabel={defaults.originLabel} />
        </div>
        <div className="lg:col-span-3">
          <AirportInput name="destination" label="To" placeholder="City or airport" defaultCode={defaults.destination} defaultLabel={defaults.destinationLabel} />
        </div>
        <div className="lg:col-span-2">
          <label className="label">Depart</label>
          <input className="input" type="date" name="depart" defaultValue={defaults.depart} />
        </div>
        <div className="lg:col-span-2">
          <label className="label">Return</label>
          <input className="input disabled:opacity-40" type="date" name="return" defaultValue={defaults.return} disabled={!roundTrip} />
        </div>
        <div className="lg:col-span-1">
          <label className="label">Pax</label>
          <input className="input" type="number" name="adults" min={1} max={9} defaultValue={defaults.adults ?? 1} />
        </div>
        <div className="lg:col-span-1">
          <label className="label">Cabin</label>
          <select className="input !px-2" name="cabin" defaultValue={defaults.cabin ?? "ECONOMY"}>
            {CABINS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="hidden text-xs text-slate-500 sm:block">
          Prices shown are the <span className="text-slate-300">all-in total</span> — base + taxes, fees &amp; a checked bag.
        </p>
        <button type="submit" className="btn-primary w-full px-8 sm:w-auto">Search flights</button>
      </div>
    </form>
  );
}
