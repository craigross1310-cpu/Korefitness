import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Kore Fitness & Nutrition · Glasgow", template: "%s · Kore Fitness & Nutrition" },
  description: "Coached training and nutrition support in Glasgow. Book sessions, manage your membership and check in with your coach.",
  applicationName: "Kore Fitness & Nutrition",
  appleWebApp: { capable: true, title: "KORE", statusBarStyle: "black-translucent" },
  openGraph: { title: "Kore Fitness & Nutrition · Glasgow", description: "Coached training and nutrition support in Glasgow.", images: ["/brand/og.png"] },
};

export const viewport: Viewport = {
  themeColor: "#1b1b1b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
