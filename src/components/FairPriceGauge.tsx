import type { FairPrice } from "@/lib/fair-price";
import { bucketCopy } from "@/lib/fair-price";
import { formatForMarket } from "@/lib/format";
import type { Market } from "@/lib/types";

// Honest fair-price gauge: shows where the current all-in sits within the recent
// price range. No predictions, no "accuracy" claims — just the distribution.
export function FairPriceGauge({ fp, currentCents, market }: { fp: FairPrice; currentCents: number; market: Market }) {
  const span = Math.max(1, fp.max - fp.min);
  const at = (c: number) => `${Math.min(100, Math.max(0, ((c - fp.min) / span) * 100))}%`;
  const copy = bucketCopy(fp.bucket);

  return (
    <div className="card-surface p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="font-semibold">Is this a good price?</h3>
        <span className={`text-sm font-semibold ${copy.color}`}>{copy.label}</span>
      </div>

      <div className="relative mt-6 h-2 rounded-full bg-ink-700">
        {/* typical band (p25–p75) */}
        <div className="absolute top-0 h-2 rounded-full bg-ink-600" style={{ left: at(fp.p25), right: `calc(100% - ${at(fp.p75)})` }} />
        {/* median tick */}
        <div className="absolute top-[-3px] h-3.5 w-px bg-slate-400" style={{ left: at(fp.median) }} />
        {/* current marker */}
        <div className="absolute top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink-950 bg-accent shadow-glow" style={{ left: at(currentCents) }} />
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-slate-500">
        <span>{formatForMarket(fp.min, market)}</span>
        <span>typical {formatForMarket(fp.median, market)}</span>
        <span>{formatForMarket(fp.max, market)}</span>
      </div>

      <p className="mt-3 text-sm text-slate-400">
        At <span className="font-semibold text-slate-200">{formatForMarket(currentCents, market)}</span>, this fare is{" "}
        <span className={copy.color}>{copy.note}</span>{" "}
        ({fp.deltaPctVsMedian > 0 ? "+" : ""}{fp.deltaPctVsMedian}% vs typical).
      </p>
      <p className="mt-1 text-[11px] text-slate-600">Based on {fp.n} days of tracked prices for this route. Not a prediction.</p>
    </div>
  );
}
