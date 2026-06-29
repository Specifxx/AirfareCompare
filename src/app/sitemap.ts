import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { POPULAR_ROUTES, routeSlug } from "@/lib/routes";

export const revalidate = 86400;

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/alerts`, changeFrequency: "monthly", priority: 0.5 },
  ];
  const routeRoutes: MetadataRoute.Sitemap = POPULAR_ROUTES.map((r) => ({
    url: `${SITE_URL}/route/${routeSlug(r.origin, r.destination)}`,
    changeFrequency: "daily",
    priority: 0.8,
  }));
  return [...staticRoutes, ...routeRoutes];
}
