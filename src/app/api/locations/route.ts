import { NextResponse } from "next/server";
import { AIRPORTS } from "@/lib/airports";

// Build a suggestion index once: every airport + one entry per multi-airport metro.
interface Suggestion { code: string; label: string; sub: string; metro: boolean }

const METRO_GROUPS = new Map<string, typeof AIRPORTS>();
for (const a of AIRPORTS) {
  if (!METRO_GROUPS.has(a.metro)) METRO_GROUPS.set(a.metro, []);
  METRO_GROUPS.get(a.metro)!.push(a);
}

const SUGGESTIONS: Suggestion[] = [];
for (const [metro, members] of METRO_GROUPS) {
  if (members.length > 1) {
    SUGGESTIONS.push({
      code: metro,
      label: `${members[0].city} — all airports`,
      sub: `${members.length} airports · ${members.map((m) => m.iata).join(", ")}`,
      metro: true,
    });
  }
}
for (const a of AIRPORTS) {
  SUGGESTIONS.push({ code: a.iata, label: `${a.city} ${a.iata}`, sub: `${a.name}, ${a.country}`, metro: false });
}

export function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().toLowerCase();
  if (!q) return NextResponse.json({ results: [] });
  const scored = SUGGESTIONS.map((s) => {
    const hay = `${s.code} ${s.label} ${s.sub}`.toLowerCase();
    let score = -1;
    if (s.code.toLowerCase() === q) score = 100;
    else if (s.label.toLowerCase().startsWith(q)) score = 80;
    else if (s.code.toLowerCase().startsWith(q)) score = 75;
    else if (hay.includes(q)) score = 40;
    return { s, score: score + (s.metro ? 5 : 0) };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((x) => x.s);
  return NextResponse.json({ results: scored });
}
