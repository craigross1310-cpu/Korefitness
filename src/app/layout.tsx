import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "KORE Fitness Glasgow", template: "%s · KORE Fitness" },
  description: "Small group training in Glasgow. Book classes, manage your membership and train with KORE.",
  applicationName: "KORE Fitness",
  appleWebApp: { capable: true, title: "KORE", statusBarStyle: "black-translucent" },
  openGraph: { title: "KORE Fitness Glasgow", description: "Small group training in Glasgow.", images: ["/brand/og.png"] },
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
