// Site-wide constants.
export const SITE_NAME = "AirfareCompare";
export const SITE_TAGLINE = "Honest flight comparison — the real all-in price.";
export const CONTACT_EMAIL = "hello@airfarecompare.com";
// Canonical origin (no trailing slash). Used for metadata, sitemap and robots.
// Override per-deploy with NEXT_PUBLIC_SITE_URL (e.g. your Vercel URL).
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://airfarecompare.vercel.app"
).replace(/\/$/, "");
