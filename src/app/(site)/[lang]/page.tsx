import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Hero } from "@/components/home/Hero";
import { Services } from "@/components/home/Services";
import { FeaturedTours } from "@/components/home/FeaturedTours";
import { Transfers } from "@/components/home/Transfers";
import { Hotels } from "@/components/home/Hotels";
import { AboutArmenia } from "@/components/home/AboutArmenia";
import { TripCalculator } from "@/components/home/TripCalculator";
import { TrustContact } from "@/components/home/TrustContact";
import { readContent } from "@/lib/content-server";
import { HTML_LANG, isLocale } from "@/lib/locales";
import type { Locale } from "@/types";

export const dynamic = "force-dynamic";

function originFrom(siteUrl: string, headerStore: Headers) {
  if (siteUrl.trim()) return siteUrl.replace(/\/$/, "");
  const host = headerStore.get("x-forwarded-host") || headerStore.get("host") || "127.0.0.1:3000";
  const proto = headerStore.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}

export async function generateMetadata({
  params,
}: {
  params: { lang: string };
}): Promise<Metadata> {
  if (!isLocale(params.lang)) return {};
  const locale: Locale = params.lang;
  const content = await readContent();
  const headerStore = headers();
  const origin = originFrom(content.seo.siteUrl, headerStore);
  const languages: Record<string, string> = { "x-default": `${origin}/en` };
  (Object.keys(HTML_LANG) as Locale[]).forEach((code) => {
    languages[HTML_LANG[code]] = `${origin}/${code}`;
  });

  return {
    title: content.seo.title[locale],
    description: content.seo.description[locale],
    alternates: {
      canonical: `${origin}/${locale}`,
      languages,
    },
    openGraph: {
      title: content.seo.title[locale],
      description: content.seo.description[locale],
      url: `${origin}/${locale}`,
      siteName: content.dictionaries[locale].brand,
      images: content.seo.ogImage ? [{ url: new URL(content.seo.ogImage, origin).toString() }] : undefined,
      locale: HTML_LANG[locale],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: content.seo.title[locale],
      description: content.seo.description[locale],
      images: content.seo.ogImage ? [new URL(content.seo.ogImage, origin).toString()] : undefined,
    },
  };
}

export default async function Home({ params }: { params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const locale: Locale = params.lang;
  const content = await readContent();
  const origin = originFrom(content.seo.siteUrl, headers());
  const copy = content.dictionaries[locale];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    additionalType: "https://schema.org/TouristInformationCenter",
    name: copy.brand,
    description: content.seo.description[locale],
    url: `${origin}/${locale}`,
    image: content.seo.ogImage ? new URL(content.seo.ogImage, origin).toString() : undefined,
    telephone: content.contact.phone,
    email: content.contact.email,
    areaServed: { "@type": "Country", name: "Armenia" },
    knowsLanguage: Object.values(HTML_LANG),
    makesOffer: content.tours.map((tour) => ({
      "@type": "Offer",
      name: tour.title[locale],
      description: tour.description[locale],
      price: tour.priceUsd,
      priceCurrency: "USD",
      url: `${origin}/${locale}#tours`,
    })),
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <Services />
      <FeaturedTours />
      <Transfers />
      <Hotels />
      <AboutArmenia />
      <TripCalculator />
      <TrustContact />
    </main>
  );
}
