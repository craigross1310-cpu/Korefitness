import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kore Fitness & Nutrition",
    short_name: "KORE",
    description: "Book classes and manage your KORE membership.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f7f5f1",
    theme_color: "#1b1b1b",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
