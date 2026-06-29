import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Price alerts" };

export default function AlertsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="font-display text-2xl font-bold">Price-drop &amp; mistake-fare alerts</h1>
      <p className="text-slate-400">
        Watch a route and we’ll email you when an all-in fare drops unusually far below its typical range —
        the same anomaly detection that powers the deals feed. No spam, no fake urgency.
      </p>
      <form className="card-surface space-y-3 p-5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">From</label>
            <input className="input uppercase" placeholder="JFK" />
          </div>
          <div>
            <label className="label">To</label>
            <input className="input uppercase" placeholder="LHR" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Notify me below</label>
            <input className="input" placeholder="e.g. 450" />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" placeholder="you@example.com" />
          </div>
        </div>
        <button type="button" disabled className="btn-primary w-full opacity-60">Create alert (enabled once accounts ship)</button>
        <p className="text-center text-[11px] text-slate-600">
          Accounts + email delivery (Resend) land in the next phase. The detection engine already runs on the{" "}
          <Link href="/#deals" className="text-brand-300 hover:underline">deals feed</Link>.
        </p>
      </form>
    </div>
  );
}
