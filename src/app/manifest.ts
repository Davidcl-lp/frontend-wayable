import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Wayable",
    short_name: "Wayable",
    description: "Rutas urbanas adaptadas a tus necesidades de accesibilidad.",
    lang: "es",
    start_url: "/explorar",
    scope: "/",
    display: "standalone",
    background_color: "#f4f8f6",
    theme_color: "#087f62",
    orientation: "any",
    categories: ["navigation", "travel", "utilities"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
