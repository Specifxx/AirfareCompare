import { notFound } from "next/navigation";
import { findOffer } from "@/lib/search";
import { generateHistory, fairPrice } from "@/lib/fair-price";
import { FairPriceGauge } from "@/components/FairPriceGauge";
import { affiliateUrl } from "@/lib/affiliate";
import { formatForMarket, formatCo2 } from "@/lib/format";
import { fmtTime, fmtDuration, fmtDayMon, minutesBetween } from "@/lib/util";
import { layoverColor } from "@/lib/layover";
import { transferForMarket } from "@/lib/transfer";
import { airport } from "@/lib/airports";
import type { Segment } from "@/lib/types";

export const dynamic = "force-dynamic";

function Itinerary({ segments, title }: { segments: Segment[]; title: string }) {
  return (
    <div className="card-surface p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-300">{title}</h3>
      <div className="space-y-1">
        {segments.map((s, i) => {
          const ap = airport(s.from); const apTo = airport(s.to);
          const layoverMin = i < segments.length - 1 ? minutesBetween(s.arriveAt, segments[i + 1].departAt) : 0;
          return (
            <div key={i}>
              <div className="flex items-center gap-3 rounded-xl bg-ink-900/60 p-3">
                <div className="w-14 text-center">
                  <div className="font-display text-base">{fmtTime(s.departAt)}</div>
                  <div className="text-xs text-slate-500">{s.from}</div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{ap?.city ?? s.from} → {apTo?.city ?? s.to}</span>
                    <span>{fmtDuration(s.durationMin)}</span>
                  </div>
                  <div className="my-1 h-px bg-ink-600" />
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{s.carrierName} · {s.flightNumber} · {s.aircraft}</span>
                    <span>{formatCo2(s.co2Kg)} CO₂</span>
                  </div>
                </div>
                <div className="w-14 text-center">
                  <div className="font-display text-base">{fmtTime(s.arriveAt)}</div>
                  <div className="text-xs text-slate-500">{s.to}</div>
                </div>
              </div>
              {layoverMin > 0 && (
                <div className="py-1 pl-16 text-xs text-slate-500">
                  ⏱ {fmtDuration(layoverMin)} layover in {apTo?.city ?? s.to}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default async function OfferPage({ params }: { params: { id: string } }) {
  const found = await findOffer(params.id);
  if (!found) notFound();
  const { offer, result } = found;
  const p = result.params;

  const origin = offer.segmentsOut[0].from;
  const arrival = offer.segmentsOut[offer.segmentsOut.length - 1].to;
  const history = generateHistory(origin, arrival, offer.market, p.cabin);
  const fp = fairPrice(offer.allInCents, history);
  const transfer = transferForMarket(arrival, offer.market);
  const co2Pct = result.medianCo2Kg ? Math.round(((offer.co2KgPerPax - result.medianCo2Kg) / result.medianCo2Kg) * 100) : 0;

  const Row = ({ label, value, sub, strong }: { label: string; value: string; sub?: string; strong?: boolean }) => (
    <div className="flex items-center justify-between py-1.5">
      <span className={`text-sm ${strong ? "font-semibold text-slate-100" : "text-slate-400"}`}>{label}{sub && <span className="ml-1 text-xs text-slate-600">{sub}</span>}</span>
      <span className={`${strong ? "text-lg font-bold text-accent" : "text-sm text-slate-200"}`}>{value}</span>
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">
          {airport(origin)?.city ?? origin} → {airport(arrival)?.city ?? arrival}
        </h1>
        <p className="text-sm text-slate-500">
          {offer.validatingAirlineName} · {fmtDayMon(offer.segmentsOut[0].departAt)} · {offer.stops === 0 ? "Nonstop" : `${offer.stops} stop`} · {fmtDuration(offer.totalDurationMin)}
          {result.source === "synthetic" && <span className="ml-2 text-warn">· sample data</span>}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
        {/* Left: itinerary + layover */}
        <div className="space-y-4">
          <Itinerary segments={offer.segmentsOut} title="Outbound" />
          {offer.segmentsRet.length > 0 && <Itinerary segments={offer.segmentsRet} title="Return" />}

          {/* Layover analysis */}
          <div className="card-surface p-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-semibold">Connection quality</h3>
              <span className={`text-sm font-semibold ${layoverColor(offer.layover.score)}`}>{offer.layover.score}/100 · {offer.layover.label}</span>
            </div>
            <ul className="space-y-1.5">
              {offer.layover.reasons.map((r, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-400"><span className="text-slate-600">•</span>{r}</li>
              ))}
            </ul>
          </div>

          {/* Carbon */}
          <div className="card-surface p-4">
            <h3 className="mb-1 font-semibold">Carbon footprint</h3>
            <p className="text-sm text-slate-400">
              <span className="text-leaf">{formatCo2(offer.co2KgPerPax)} CO₂</span> per traveller
              {result.medianCo2Kg ? <> — {co2Pct <= 0 ? `${Math.abs(co2Pct)}% below` : `${co2Pct}% above`} the median option for this search.</> : "."}
              {offer.co2Estimated && <span className="ml-1 text-xs text-slate-600">(estimated)</span>}
            </p>
          </div>
        </div>

        {/* Right: price + book + fair price */}
        <div className="space-y-4">
          <div className="card-surface p-4">
            <h3 className="mb-1 font-semibold">The real all-in price</h3>
            <div className="divide-y divide-ink-800">
              <Row label="Base fare" value={formatForMarket(offer.baseCents, offer.market)} />
              <Row label="Taxes" value={formatForMarket(offer.taxesCents, offer.market)} />
              <Row label="Carrier fees" value={formatForMarket(offer.feesCents, offer.market)} />
              <Row label="Checked bag" sub={offer.includedBags > 0 ? "(included)" : "(est. — not included)"} value={offer.includedBags > 0 ? "Included" : `+${formatForMarket(offer.bagFeeCents, offer.market)}`} />
              <Row label="All-in total" value={formatForMarket(offer.allInCents, offer.market)} strong />
            </div>
            <p className="mt-2 text-[11px] text-slate-600">Standard seat selection est. +{formatForMarket(offer.seatFeeCents, offer.market)} if you want it. {p.adults > 1 ? `Per person; ${p.adults} travellers.` : ""}</p>
            <a href={affiliateUrl(offer.deepLinkUrl)} target="_blank" rel="nofollow sponsored noopener" className="btn-primary mt-3 w-full">
              Book — {formatForMarket(offer.allInCents, offer.market)} →
            </a>
            <p className="mt-2 text-center text-[11px] text-slate-600">We link you out to book. We never add fees.</p>
          </div>

          {fp && <FairPriceGauge fp={fp} currentCents={offer.allInCents} market={offer.market} />}

          <div className="card-surface p-4">
            <h3 className="mb-1 text-sm font-semibold">Getting into town</h3>
            <p className="text-sm text-slate-400">
              From {airport(arrival)?.name ?? arrival}: <span className="text-slate-200">~{formatForMarket(transfer.cents, offer.market)}</span>
              {transfer.note && <span className="text-slate-500"> · {transfer.note}</span>}
            </p>
            <p className="mt-1 text-[11px] text-slate-600">Door-to-door total ≈ {formatForMarket(offer.allInCents * p.adults + transfer.cents, offer.market)} incl. transfer.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
