import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  // Demo build: keep it out of search indexes until it replaces the live site.
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
