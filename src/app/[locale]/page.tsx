import { notFound } from "next/navigation";
import { ConfigureClient } from "@/components/configure/configure-client";
import { requireEnv } from "@/config/env";
import { LANDING_LAYOUT } from "@/landing/layout";
import { getTranslator } from "@/i18n/translator";
import { isLocale } from "@/i18n/locales";

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getTranslator(locale);
  const siteOrigin = requireEnv("SITE_ORIGIN");
  const whatsappPhone = requireEnv("WHATSAPP_PHONE");
  return (
    <main className={LANDING_LAYOUT.page}>
      <section className={LANDING_LAYOUT.hero}>
        <h1 className={LANDING_LAYOUT.heroTitle}>{t("hero.title")}</h1>
        <p className={LANDING_LAYOUT.heroSubtitle}>{t("hero.subtitle")}</p>
      </section>
      <ConfigureClient
        locale={locale}
        siteOrigin={siteOrigin}
        whatsappPhone={whatsappPhone}
        showHeader={false}
      />
    </main>
  );
}
