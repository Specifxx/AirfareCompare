# AirfareCompare

Honest flight comparison — ranks fares on the **real all-in price** (base + taxes +
bag + optional seat), with **honest price history**, a **layover quality score**,
**nearby-airport + ground-transfer** totals, **carbon ranking**, and a **price-drop /
mistake-fare** deals feed. Built to be better than Google Flights / Skyscanner / Kayak
/ Kiwi by fixing the thing they all hide: the price you actually pay.

Part of the CompareEmpire family — **Next.js 14 (app router) + Tailwind 3** (TypeScript).

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
```

No env vars, no database, no API keys required. The app renders from a **deterministic
synthetic catalogue** (real airports/airlines, plausible fares) so every screen is fully
clickable out of the box.

Try: `JFK → LHR`, or a metro search `LON → NYC` (expands to all nearby airports), or open
a route page like `/route/syd-lax`.

## Deploy to Vercel

1. Push this repo/branch to GitHub (already wired to `specifxx/airfarecompare`).
2. In Vercel: **New Project → import the repo** → Framework preset **Next.js** → Deploy.
   No environment variables are needed for the preview.
3. (Optional) set `NEXT_PUBLIC_SITE_URL` to your deployed URL for correct metadata.

## Going live (next phases)

- **Live fares:** set `AMADEUS_API_KEY` / `AMADEUS_API_SECRET` (Amadeus Self-Service free
  tier). `src/lib/amadeus.ts` is the seam; `runSearch()` automatically prefers it and falls
  back to synthetic when keys are absent or quota is exhausted.
- **Affiliate revenue:** set `NEXT_PUBLIC_TRAVELPAYOUTS_MARKER` — every outbound "Book"
  link is an Aviasales/Travelpayouts deep link.
- **Persistence + alerts + auth:** Postgres (Prisma) for price history accumulation, email
  price alerts (Resend) and accounts — see `plans/` design.

## Architecture

- `src/lib/synthetic.ts` — deterministic offer generator (same search → same offers).
- `src/lib/search.ts` — orchestrator: fans out across nearby airports, merges, ranks. Live
  Amadeus plugs in here.
- `src/lib/all-in`*/`layover.ts`/`carbon.ts`/`transfer.ts`/`fair-price.ts` — the six
  differentiators.
- `src/lib/airports.ts` / `airlines.ts` — curated reference data + the static bag-fee,
  airport-quality and transfer-cost tables.
- `src/app/*` — home, `/search`, `/offer/[id]`, `/route/[slug]`, `/about`, `/alerts`.
