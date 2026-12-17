import { ImageResponse } from "next/og";
import { loadAnton } from "@/lib/og-font";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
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
          fontSize: 38,
          borderRadius: 14,
          letterSpacing: 1,
        }}
      >
        OG
      </div>
    ),
    { ...size, fonts: [{ name: "Anton", data: await loadAnton(), style: "normal", weight: 400 }] },
  );
}
