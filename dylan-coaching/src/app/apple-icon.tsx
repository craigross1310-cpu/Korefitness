import { ImageResponse } from "next/og";
import { loadAnton } from "@/lib/og-font";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0d0d0c",
          color: "#f3efe7",
          fontFamily: "Anton",
          fontSize: 96,
          letterSpacing: 2,
        }}
      >
        OG
      </div>
    ),
    { ...size, fonts: [{ name: "Anton", data: await loadAnton(), style: "normal", weight: 400 }] },
  );
}
