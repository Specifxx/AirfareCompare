import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SITE_NAME, SITE_URL, SITE_TAGLINE } from "@/lib/site";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Honest flight comparison with the real all-in price`,
    template: `%s — ${SITE_NAME}`,
  },
  description:
    "Compare flights on the true all-in price — base fare plus taxes, bags and seat fees — with honest price history, layover quality scores, nearby-airport totals and carbon ranking. No hidden fees, no fake urgency.",
  applicationName: SITE_NAME,
  keywords: ["flights", "cheap flights", "flight comparison", "all-in price", "airfare", "baggage fees", "layover", "carbon"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, url: SITE_URL, title: SITE_NAME, description: SITE_TAGLINE },
  twitter: { card: "summary_large_image" },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: SITE_URL },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#site`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_TAGLINE,
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/search?origin={origin}&destination={destination}`,
        "query-input": "required name=origin",
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <Navbar />
        <main className="container-app py-6 sm:py-8">{children}</main>
        <footer className="mt-12 border-t border-ink-800">
          <div className="container-app flex flex-col gap-2 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getUTCFullYear()} {SITE_NAME}. Independent flight metasearch — we link you out to book and never hide fees.
            </p>
            <div className="flex gap-4">
              <Link href="/about" className="hover:text-slate-300">About</Link>
              <Link href="/alerts" className="hover:text-slate-300">Price alerts</Link>
              <Link href="/search?origin=JFK&destination=LHR" className="hover:text-slate-300">Search</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
