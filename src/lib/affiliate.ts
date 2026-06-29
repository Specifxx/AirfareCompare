// Affiliate link wrapper (family pattern). Ensures any Aviasales/Travelpayouts
// outbound link carries our marker. Safe on any string.
import { TRAVELPAYOUTS_MARKER } from "./providers";

export function affiliateUrl(url: string | null | undefined): string {
  if (!url) return "#";
  try {
    const u = new URL(url);
    const isPartner = /(?:^|\.)(aviasales\.com|travelpayouts\.com|wayaway\.io)$/i.test(u.hostname);
    if (isPartner && TRAVELPAYOUTS_MARKER && !u.searchParams.get("marker")) {
      u.searchParams.set("marker", TRAVELPAYOUTS_MARKER);
    }
    return u.toString();
  } catch {
    return url;
  }
}
