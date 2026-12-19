import { notFound } from "next/navigation";
import { ConfigureClient } from "@/components/configure/configure-client";
import { requireEnv } from "@/config/env";
import { LANDING_LAYOUT } from "@/landing/layout";
import { isLocale } from "@/i18n/locales";

export default async function ConfigurePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <main className={LANDING_LAYOUT.page}>
      <ConfigureClient
        locale={locale}
        siteOrigin={requireEnv("SITE_ORIGIN")}
        whatsappPhone={requireEnv("WHATSAPP_PHONE")}
      />
    </main>
  );
}
