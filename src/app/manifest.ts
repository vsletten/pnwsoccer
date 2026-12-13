import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PNW Soccer — Pacific NW Youth Soccer Hub",
    short_name: "PNW Soccer",
    description:
      "Washington & Pacific Northwest youth soccer schedules, PPM standings, Opponent Scout, venue field guides, Rain/Wind/AQI conditions, and family calendars.",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#060d18",
    theme_color: "#060d18",
    categories: ["sports", "lifestyle"],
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
    shortcuts: [
      {
        name: "My Family Schedule",
        short_name: "My Family",
        description: "Jump straight to your pinned teams and weekend schedule",
        url: "/my-teams",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Matchday Hub",
        short_name: "Matchday",
        description: "This weekend's PNW fixtures, marquee clashes & field weather",
        url: "/matchday",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Venue Field Guides",
        short_name: "Venues",
        description: "24 PNW complexes with parking tips, maps & live AQI",
        url: "/venues",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
