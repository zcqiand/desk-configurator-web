import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { SiteFooter } from "@/components/app/site-footer";
import { SiteHeader } from "@/components/app/site-header";
import { requireEnv } from "@/config/env";
import { LOCALES, htmlLang, isLocale, type Locale } from "@/i18n/locales";
import { buildJsonLd, buildSeoMetadata } from "@/i18n/seo";

type LocaleParams = { locale: string };

export function generateStaticParams(): LocaleParams[] {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildSeoMetadata(locale, requireEnv("SITE_ORIGIN"));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<LocaleParams>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const siteOrigin = requireEnv("SITE_ORIGIN");
  const whatsappPhone = requireEnv("WHATSAPP_PHONE");
  const jsonLd = buildJsonLd(typed, siteOrigin);
  return (
    <html lang={htmlLang(typed)}>
      <body className="bg-background text-foreground flex min-h-screen flex-col antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <SiteHeader locale={typed} whatsappPhone={whatsappPhone} />
        <div className="flex-1">{children}</div>
        <SiteFooter locale={typed} whatsappPhone={whatsappPhone} />
      </body>
    </html>
  );
}
