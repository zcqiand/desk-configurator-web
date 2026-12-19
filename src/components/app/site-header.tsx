import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/locales";
import { getTranslator } from "@/i18n/translator";
import { LANDING_LAYOUT } from "@/landing/layout";
import { normalizePhone } from "@/rfq/whatsapp";
import { LocaleSwitch } from "./locale-switch";

/** 顶部品牌条：品牌名 + 页内锚点 + WhatsApp + 语言切换（中/英共用）。 */
export function SiteHeader({
  locale,
  whatsappPhone,
}: {
  locale: Locale;
  whatsappPhone: string;
}) {
  const t = getTranslator(locale);
  const waHref = `https://wa.me/${normalizePhone(whatsappPhone)}`;
  return (
    <header className={LANDING_LAYOUT.header}>
      <div className={LANDING_LAYOUT.headerInner}>
        <div className="flex items-center gap-3">
          <Link href={`/${locale}`} className="text-base font-bold tracking-tight">
            {t("seo.siteName")}
          </Link>
          <nav className="hidden items-center gap-1 sm:flex">
            <Button asChild variant="ghost" size="sm">
              <a href="#config">{t("nav.config")}</a>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <a href="#rfq">{t("nav.quote")}</a>
            </Button>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <a href={waHref} target="_blank" rel="noreferrer">
              {t("whatsapp.button")}
            </a>
          </Button>
          <LocaleSwitch locale={locale} />
        </div>
      </div>
    </header>
  );
}
