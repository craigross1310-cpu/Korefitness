import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { loadAnton } from "@/lib/og-font";

export const alt = "Dylan — The OG Coach. Build the body. Change the standard.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const photo = await readFile(path.join(process.cwd(), "public/images/og-background.jpg"));
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0d0d0c" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" width={1200} height={630} style={{ position: "absolute", inset: 0, objectFit: "cover", opacity: 0.55 }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(90deg, rgba(13,13,12,0.95) 0%, rgba(13,13,12,0.6) 55%, rgba(13,13,12,0.2) 100%)",
          }}
        />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, color: "#f3efe7", fontFamily: "Anton", fontSize: 40 }}>
            DYLAN
            <div style={{ width: 2, height: 40, background: "rgba(243,239,231,0.35)" }} />
            <div style={{ fontSize: 18, letterSpacing: 5, display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
              <span>THE OG</span>
              <span>COACH</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Anton", fontSize: 104, lineHeight: 0.95 }}>
            <span style={{ color: "#f3efe7" }}>BUILD THE BODY.</span>
            <span style={{ color: "#b0b48a" }}>CHANGE THE STANDARD.</span>
          </div>
          <div style={{ color: "rgba(243,239,231,0.7)", fontSize: 26, display: "flex" }}>
            Body transformation &amp; nutrition coaching
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Anton", data: await loadAnton(), style: "normal", weight: 400 }] },
  );
}
