import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/go/", "/my-teams"],
      },
    ],
    sitemap: "https://pnwsoccer.ai/sitemap.xml",
    host: "https://pnwsoccer.ai",
  };
}
