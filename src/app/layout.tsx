import type { Metadata } from "next";
import localFont from "next/font/local";
import { cookies, headers } from "next/headers";
import "./globals.css";
import { AppProviders } from "@/context/AppProviders";
import { Analytics, AnalyticsNoScript } from "@/components/seo/Analytics";
import { readContent } from "@/lib/content-server";
import { HTML_LANG, isLocale } from "@/lib/locales";

const sans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-sans",
  weight: "100 900",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = await readContent();
  const headerLang = headers().get("x-ae-lang");
  const cookieLang = cookies().get("ae_lang")?.value;
  const locale = isLocale(headerLang) ? headerLang : isLocale(cookieLang) ? cookieLang : "en";

  return (
    <html lang={HTML_LANG[locale]} className={sans.variable}>
      <body className="font-sans antialiased">
        <AnalyticsNoScript gtmId={content.seo.gtmId} />
        <Analytics gaId={content.seo.gaId} gtmId={content.seo.gtmId} />
        <AppProviders initialContent={content} initialLocale={locale}>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
