import type { Metadata, Viewport } from "next";
import "@fontsource-variable/jost";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BookingDock } from "@/components/booking-dock";
import { MotionProvider } from "@/components/motion-provider";
import { fullAddress, studio, booking } from "@/data/studio";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aura Lagree Studio | Lagree Fitness in Glasgow",
    template: "%s | Aura Lagree Studio, Glasgow",
  },
  description:
    "Glasgow's home of Lagree. 45-minute, high intensity, low impact classes on the Megaformer at Aura Lagree Studio, Hillington. Book your first class.",
  keywords: ["Lagree Glasgow", "Megaformer Glasgow", "Lagree fitness", "Aura Lagree", "Hillington fitness studio", "low impact workout Glasgow"],
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: studio.name,
    images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "The Aura Lagree studio in Glasgow" }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#0c0b09",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ExerciseGym",
  name: studio.name,
  email: studio.email,
  url: siteUrl,
  image: `${siteUrl}/images/studio-wide.jpg`,
  sameAs: [studio.instagramUrl],
  address: {
    "@type": "PostalAddress",
    streetAddress: studio.address.line1,
    addressLocality: `${studio.address.locality}, ${studio.address.city}`,
    postalCode: studio.address.postcode,
    addressCountry: "GB",
  },
  geo: { "@type": "GeoCoordinates", latitude: studio.address.lat, longitude: studio.address.lng },
  potentialAction: { "@type": "ReserveAction", target: booking.schedule },
  description: `Lagree fitness studio at ${fullAddress}.`,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" data-scroll-behavior="smooth">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <MotionProvider>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <BookingDock />
        </MotionProvider>
      </body>
    </html>
  );
}
