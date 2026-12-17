import type { MetadataRoute } from "next";
import { nav } from "@/content/site";
import { coachingSubPages } from "@/content/services";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const main = nav.map((item) => ({
    url: `${siteUrl()}${item.href === "/" ? "" : item.href}`,
    changeFrequency: "monthly" as const,
    priority: item.href === "/" ? 1 : item.href === "/apply" ? 0.9 : 0.7,
  }));
  const sub = coachingSubPages.map((page) => ({
    url: `${siteUrl()}${page.href}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  return [...main, ...sub];
}
