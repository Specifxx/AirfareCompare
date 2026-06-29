// Layover quality scoring — one of AirfareCompare's differentiators. Pure function
// over an itinerary's segments; needs no external data beyond the static airport
// quality scores. Higher score = smoother connections.
import type { Segment, LayoverResult, LayoverLeg } from "./types";
import { airport } from "./airports";
import { minutesBetween, fmtDuration, hourOf } from "./util";

export function computeLayover(segments: Segment[]): LayoverResult {
  if (segments.length <= 1) {
    return { score: 100, label: "Nonstop", reasons: ["Direct flight — no connections to worry about."], legs: [] };
  }

  let score = 100;
  const reasons: string[] = [];
  const legs: LayoverLeg[] = [];

  for (let i = 0; i < segments.length - 1; i++) {
    const prev = segments[i];
    const next = segments[i + 1];
    const mins = Math.max(0, minutesBetween(prev.arriveAt, next.departAt));
    const airportChange = prev.to !== next.from;
    const arrHour = hourOf(prev.arriveAt);
    const overnight = mins > 300 && (arrHour >= 21 || arrHour < 6);
    const ap = airport(prev.to);
    const name = ap ? `${ap.city} (${ap.iata})` : prev.to;

    legs.push({ airport: prev.to, minutes: mins, overnight, airportChange });

    if (mins < 45) {
      score -= 45;
      reasons.push(`Only ${fmtDuration(mins)} in ${name} — below the minimum connection time; a real risk of misconnecting.`);
    } else if (mins < 60) {
      score -= 28;
      reasons.push(`${fmtDuration(mins)} in ${name} — tight; fine if both flights are on time and the gates are close.`);
    } else if (mins <= 90) {
      score -= 6;
      reasons.push(`${fmtDuration(mins)} in ${name} — a touch short but workable.`);
    } else if (mins <= 180) {
      reasons.push(`${fmtDuration(mins)} in ${name} — comfortable sweet-spot connection.`);
    } else if (mins <= 300) {
      score -= 8;
      reasons.push(`${fmtDuration(mins)} in ${name} — long; time for a meal or a lounge.`);
    } else if (mins <= 480) {
      score -= 16;
      reasons.push(`${fmtDuration(mins)} in ${name} — very long layover.`);
    } else {
      score -= 24;
      reasons.push(`${fmtDuration(mins)} in ${name} — an excessively long wait.`);
    }

    if (overnight) {
      score -= 14;
      reasons.push(`Overnight wait in ${name} — you may need an airport hotel.`);
    }
    if (airportChange) {
      score -= 35;
      reasons.push(`You change airports (${prev.to} → ${next.from}) — self-transfer with your bags across town.`);
    }
    if (ap) {
      const adj = Math.round((ap.quality - 70) / 4);
      score += adj;
      if (ap.quality >= 88) reasons.push(`${name} is a top-rated airport for a layover.`);
      else if (ap.quality < 58) reasons.push(`${name} is a below-average airport to be stuck in.`);
    }
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const label = score >= 85 ? "Excellent" : score >= 70 ? "Good" : score >= 50 ? "Tight" : "Rough";
  return { score, label, reasons, legs };
}

export function layoverColor(score: number): string {
  if (score >= 85) return "text-good";
  if (score >= 70) return "text-accent";
  if (score >= 50) return "text-warn";
  return "text-bad";
}
