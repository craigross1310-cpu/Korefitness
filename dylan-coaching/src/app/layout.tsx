import type { Metadata, Viewport } from "next";
import { MotionConfig } from "motion/react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteEffects } from "@/components/layout/site-effects";
import { brand, social } from "@/content/site";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const description =
  "Body transformation and nutrition coaching with Dylan, The OG Coach. Lose fat, build muscle and transform your body — no extremes, no guesswork. Apply for 1-1 personal training or online coaching.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${brand.fullName} | Body Transformation & Nutrition Coaching`,
    template: `%s | ${brand.fullName}`,
  },
  description,
  applicationName: brand.fullName,
  keywords: [
    "body transformation coach",
    "online fitness coach",
    "nutrition coach",
    "personal trainer",
    "fat loss coaching",
    "muscle building",
    "1-1 personal training",
    "online coaching",
  ],
  authors: [{ name: "Dylan", url: social.instagram.url }],
  openGraph: {
    type: "website",
    siteName: brand.fullName,
    locale: "en_GB",
    title: `${brand.fullName} | Body Transformation & Nutrition Coaching`,
    description,
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#0d0d0c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before paint so scroll-reveal styles only apply when JS is available.
const jsFlag = `document.documentElement.classList.add('js')`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: brand.fullName,
  description,
  url: siteUrl(),
  image: `${siteUrl()}/images/dylan-avatar.jpg`,
  sameAs: [social.instagram.url, social.linktree.url],
  serviceType: ["Body transformation coaching", "Nutrition coaching", "Personal training", "Online coaching"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="min-h-dvh overflow-x-clip">
        <MotionConfig reducedMotion="user">
          <SiteHeader />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <SiteFooter />
        </MotionConfig>
        <SiteEffects />
      </body>
    </html>
  );
}
