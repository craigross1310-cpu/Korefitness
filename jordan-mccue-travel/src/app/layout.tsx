import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { isDemo, site } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.fullName} | Holidays and private transfers`, template: `%s | ${site.fullName}` },
  description: "Personal holiday planning, airport transfers and chauffeur hire, arranged with one person from first enquiry to front door.",
  openGraph: { type: "website", locale: "en_GB", siteName: site.fullName },
  // A demonstration shouldn't turn up in search results.
  robots: isDemo ? { index: false, follow: false } : undefined,
};
export const viewport: Viewport = { themeColor: "#0f1e31" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
