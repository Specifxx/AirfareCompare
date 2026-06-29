import Link from "next/link";
import { Logo } from "./Logo";
import { MarketSwitcher } from "./MarketSwitcher";
import { getMarket } from "@/lib/get-market";

export function Navbar() {
  const market = getMarket();
  return (
    <header className="sticky top-0 z-30 border-b border-ink-800 bg-ink-950/80 backdrop-blur">
      <div className="container-app flex h-14 items-center justify-between gap-4">
        <Link href="/" aria-label="AirfareCompare home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 text-sm text-slate-300 sm:flex">
          <Link href="/search?origin=JFK&destination=LHR" className="rounded-lg px-3 py-1.5 hover:bg-ink-800/70">Search</Link>
          <Link href="/#deals" className="rounded-lg px-3 py-1.5 hover:bg-ink-800/70">Deals</Link>
          <Link href="/alerts" className="rounded-lg px-3 py-1.5 hover:bg-ink-800/70">Price alerts</Link>
          <Link href="/about" className="rounded-lg px-3 py-1.5 hover:bg-ink-800/70">Why us</Link>
        </nav>
        <MarketSwitcher current={market} />
      </div>
    </header>
  );
}
