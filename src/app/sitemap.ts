import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { HTML_LANG } from "@/lib/locales";
import type { Locale } from "@/types";

function origin() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  const headerStore = headers();
  const host = headerStore.get("x-forwarded-host") || headerStore.get("host") || "127.0.0.1:3000";
  const proto = headerStore.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const base = origin();
  return (Object.keys(HTML_LANG) as Locale[]).map((lang) => ({
    url: `${base}/${lang}`,
    changeFrequency: "weekly",
    priority: lang === "en" ? 1 : 0.8,
  }));
}
