"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { MARKET_LIST, MARKET_COOKIE, type MarketInfo } from "@/lib/country";
import type { Market } from "@/lib/types";

export function MarketSwitcher({ current }: { current: Market }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();
  const info = MARKET_LIST.find((m) => m.code === current) ?? MARKET_LIST[1];

  function choose(m: MarketInfo) {
    document.cookie = `${MARKET_COOKIE}=${m.code}; path=/; max-age=31536000; samesite=lax`;
    setOpen(false);
    startTransition(() => router.refresh());
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="btn-ghost px-3 py-1.5 text-sm" aria-haspopup="listbox">
        <span className="text-base leading-none">{info.flag}</span>
        <span className="hidden sm:inline">{info.currency}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" className="opacity-60"><path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" /></svg>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <ul className="absolute right-0 z-20 mt-1 w-48 overflow-hidden rounded-xl border border-ink-700 bg-ink-850 shadow-card" role="listbox">
            {MARKET_LIST.map((m) => (
              <li key={m.code}>
                <button
                  onClick={() => choose(m)}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-ink-700/60 ${m.code === current ? "text-accent" : "text-slate-200"}`}
                >
                  <span className="text-base">{m.flag}</span>
                  <span className="flex-1">{m.label}</span>
                  <span className="text-xs text-slate-500">{m.currency}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
