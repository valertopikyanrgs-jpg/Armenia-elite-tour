import type { MetadataRoute } from "next";
import { headers } from "next/headers";

function origin() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  const headerStore = headers();
  const host = headerStore.get("x-forwarded-host") || headerStore.get("host") || "127.0.0.1:3000";
  const proto = headerStore.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: `${origin()}/sitemap.xml`,
  };
}
