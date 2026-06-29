"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Offer, SearchParams } from "@/lib/types";
import { formatForMarket } from "@/lib/format";
import { fmtTime, fmtDuration } from "@/lib/util";
import { layoverColor } from "@/lib/layover";
import { carbonColor } from "@/lib/carbon";
import { airport } from "@/lib/airports";

type Transfer = { cents: number; note: string };

interface Props {
  offers: Offer[];
  params: SearchParams;
  medianCo2: number | null;
  transferMap: Record<string, Transfer>;
  airlinesPresent: { code: string; name: string }[];
  metroExpanded: boolean;
}

const SORTS = [
  { v: "best", l: "Best overall" },
  { v: "cheapest", l: "Cheapest all-in" },
  { v: "door", l: "Door-to-door total" },
  { v: "fastest", l: "Fastest" },
  { v: "depart", l: "Earliest departure" },
  { v: "green", l: "Greenest" },
  { v: "layover", l: "Best layovers" },
];

export function ResultsClient({ offers, params, medianCo2, transferMap, airlinesPresent, metroExpanded }: Props) {
  const [sort, setSort] = useState("best");
  const [maxStops, setMaxStops] = useState<number>(2);
  const [airlines, setAirlines] = useState<Set<string>>(new Set());
  const [addSeat, setAddSeat] = useState(false);
  const [maxPrice, setMaxPrice] = useState<string>("");

  const total = (o: Offer) => o.allInCents + (addSeat ? o.seatFeeCents : 0);
  const arrivalOf = (o: Offer) => o.segmentsOut[o.segmentsOut.length - 1].to;
  const transferOf = (o: Offer) => transferMap[arrivalOf(o)]?.cents ?? 0;
  const door = (o: Offer) => total(o) * params.adults + transferOf(o);

  const filtered = useMemo(() => {
    let list = offers.filter((o) => o.stops <= maxStops);
    if (airlines.size) list = list.filter((o) => airlines.has(o.validatingAirline));
    if (maxPrice) { const c = Number(maxPrice) * 100; if (c > 0) list = list.filter((o) => total(o) <= c); }
    const nums = list.map(total);
    const durs = list.map((o) => o.totalDurationMin);
    const co2s = list.map((o) => o.co2KgPerPax);
    const norm = (v: number, a: number[]) => { const mn = Math.min(...a), mx = Math.max(...a); return mx === mn ? 0 : (v - mn) / (mx - mn); };
    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sort) {
        case "cheapest": return total(a) - total(b);
        case "door": return door(a) - door(b);
        case "fastest": return a.totalDurationMin - b.totalDurationMin;
        case "depart": return a.segmentsOut[0].departAt.localeCompare(b.segmentsOut[0].departAt);
        case "green": return a.co2KgPerPax - b.co2KgPerPax;
        case "layover": return b.layover.score - a.layover.score;
        default: {
          const s = (o: Offer) => 0.55 * (1 - norm(total(o), nums)) + 0.2 * (1 - norm(o.totalDurationMin, durs)) + 0.18 * (o.layover.score / 100) + 0.07 * (1 - norm(o.co2KgPerPax, co2s));
          return s(b) - s(a);
        }
      }
    });
    return sorted;
  }, [offers, sort, maxStops, airlines, addSeat, maxPrice]); // eslint-disable-line

  function toggleAirline(code: string) {
    setAirlines((prev) => { const n = new Set(prev); n.has(code) ? n.delete(code) : n.add(code); return n; });
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
      {/* Filters */}
      <aside className="space-y-4">
        <div className="card-surface p-4">
          <h3 className="mb-2 text-sm font-semibold">Stops</h3>
          <div className="flex gap-1">
            {[{ v: 0, l: "Nonstop" }, { v: 1, l: "≤ 1" }, { v: 2, l: "Any" }].map((s) => (
              <button key={s.v} onClick={() => setMaxStops(s.v)} className={`flex-1 rounded-lg px-2 py-1.5 text-xs ${maxStops === s.v ? "bg-brand-600 text-white" : "bg-ink-800 text-slate-300"}`}>{s.l}</button>
            ))}
          </div>
        </div>

        <div className="card-surface p-4">
          <label className="flex cursor-pointer items-center justify-between gap-2">
            <span className="text-sm font-semibold">Add standard seat</span>
            <input type="checkbox" checked={addSeat} onChange={(e) => setAddSeat(e.target.checked)} className="h-4 w-4 accent-brand-500" />
          </label>
          <p className="mt-1 text-xs text-slate-500">Fold an estimated seat-selection fee into the total &amp; re-rank.</p>
        </div>

        <div className="card-surface p-4">
          <h3 className="mb-2 text-sm font-semibold">Max all-in price</h3>
          <input type="number" placeholder="No limit" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="input" />
        </div>

        <div className="card-surface p-4">
          <h3 className="mb-2 text-sm font-semibold">Airlines</h3>
          <div className="max-h-60 space-y-1 overflow-auto pr-1">
            {airlinesPresent.map((a) => (
              <label key={a.code} className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" checked={airlines.has(a.code)} onChange={() => toggleAirline(a.code)} className="h-3.5 w-3.5 accent-brand-500" />
                <span className="font-mono text-xs text-slate-500">{a.code}</span> {a.name}
              </label>
            ))}
          </div>
        </div>
      </aside>

      {/* Results */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-400">
            <span className="font-semibold text-slate-200">{filtered.length}</span> options
            {metroExpanded && <span className="ml-2 chip border-brand-500/40 text-brand-300">nearby airports included</span>}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input !w-auto !py-1.5 text-sm">
              {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
            </select>
          </div>
        </div>

        {filtered.map((o) => {
          const co2Pct = medianCo2 ? Math.round(((o.co2KgPerPax - medianCo2) / medianCo2) * 100) : 0;
          const arr = arrivalOf(o);
          const tr = transferMap[arr];
          const seg0 = o.segmentsOut[0];
          const segL = o.segmentsOut[o.segmentsOut.length - 1];
          return (
            <Link key={o.id} href={`/offer/${o.id}`} className="card-surface group flex flex-col gap-3 p-4 transition hover:border-brand-500/60 sm:flex-row sm:items-center">
              <div className="flex-1">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="rounded bg-ink-800 px-1.5 py-0.5 font-mono text-accent">{o.validatingAirline}</span>
                  {o.validatingAirlineName}
                  {(sort === "door") && tr && <span className="chip ml-1 border-brand-500/40 text-brand-300">+{formatForMarket(tr.cents, o.market)} transfer</span>}
                </div>
                <div className="mt-1.5 flex items-center gap-3">
                  <div className="text-center">
                    <div className="font-display text-lg leading-tight">{fmtTime(seg0.departAt)}</div>
                    <div className="text-xs text-slate-500">{seg0.from}</div>
                  </div>
                  <div className="flex-1">
                    <div className="text-center text-[11px] text-slate-500">{fmtDuration(o.totalDurationMin)}</div>
                    <div className="relative my-1 h-px bg-ink-600">
                      <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-ink-600" />
                    </div>
                    <div className="text-center text-[11px] text-slate-400">
                      {o.stops === 0 ? "Nonstop" : `${o.stops} stop · ${o.segmentsOut.slice(0, -1).map((s) => s.to).join(", ")}`}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-display text-lg leading-tight">{fmtTime(segL.arriveAt)}</div>
                    <div className="text-xs text-slate-500">{arr}</div>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  <span className={layoverColor(o.layover.score)}>● Layover {o.layover.score}/100 · {o.layover.label}</span>
                  <span className={carbonColor(co2Pct)}>🌿 {o.co2KgPerPax} kg CO₂ {medianCo2 ? `(${co2Pct > 0 ? "+" : ""}${co2Pct}%)` : ""}</span>
                  <span className="text-slate-500">{o.includedBags > 0 ? "✓ bag included" : "+ bag fee in price"}</span>
                </div>
              </div>
              <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-ink-800 pt-3 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                <div className="text-right">
                  <div className="text-2xl font-bold text-accent">{formatForMarket(total(o), o.market)}</div>
                  <div className="text-[11px] text-slate-500">all-in{params.adults > 1 ? "/person" : ""}{addSeat ? " incl. seat" : ""}</div>
                </div>
                <span className="btn-primary px-4 py-1.5 text-sm">Select →</span>
              </div>
            </Link>
          );
        })}

        {filtered.length === 0 && <div className="card-surface p-8 text-center text-slate-400">No options match your filters.</div>}
      </div>
    </div>
  );
}
