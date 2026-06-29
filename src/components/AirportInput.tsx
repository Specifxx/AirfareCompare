"use client";
import { useEffect, useRef, useState } from "react";

interface Suggestion { code: string; label: string; sub: string; metro: boolean }

export function AirportInput({
  name,
  label,
  placeholder,
  defaultCode = "",
  defaultLabel = "",
}: {
  name: string;
  label: string;
  placeholder: string;
  defaultCode?: string;
  defaultLabel?: string;
}) {
  const [text, setText] = useState(defaultLabel || defaultCode);
  const [code, setCode] = useState(defaultCode);
  const [list, setList] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = text.trim();
    if (!open || q.length < 1) { setList([]); return; }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/locations?q=${encodeURIComponent(q)}`);
        const json = await res.json();
        setList(json.results ?? []);
        setHi(0);
      } catch { /* ignore */ }
    }, 120);
    return () => clearTimeout(t);
  }, [text, open]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function choose(s: Suggestion) {
    setCode(s.code);
    setText(s.label);
    setOpen(false);
  }

  return (
    <div className="relative" ref={boxRef}>
      <label className="label">{label}</label>
      <input
        className="input uppercase placeholder:normal-case"
        placeholder={placeholder}
        value={text}
        autoComplete="off"
        onChange={(e) => { setText(e.target.value); setCode(""); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (!open || !list.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(h + 1, list.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
          else if (e.key === "Enter") { e.preventDefault(); choose(list[hi]); }
          else if (e.key === "Escape") setOpen(false);
        }}
      />
      {/* Submitted value: the picked code, or whatever the user typed (uppercased). */}
      <input type="hidden" name={name} value={code || text.trim().toUpperCase()} />
      {open && list.length > 0 && (
        <ul className="absolute z-30 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-ink-700 bg-ink-850 shadow-card">
          {list.map((s, i) => (
            <li key={s.code}>
              <button
                type="button"
                onMouseEnter={() => setHi(i)}
                onClick={() => choose(s)}
                className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left ${i === hi ? "bg-ink-700/60" : ""}`}
              >
                <span className="flex flex-col">
                  <span className="text-sm text-slate-100">
                    {s.label} {s.metro && <span className="chip ml-1 !py-0 text-[10px]">metro</span>}
                  </span>
                  <span className="text-xs text-slate-500">{s.sub}</span>
                </span>
                <span className="rounded-md bg-ink-800 px-2 py-0.5 font-mono text-xs text-accent">{s.code}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
