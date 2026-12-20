import type { Locale } from "@/i18n/locales";
import { getTranslator } from "@/i18n/translator";
import { LANDING_LAYOUT } from "@/landing/layout";

/** 页脚：品牌、主张与免责说明。 */
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  return (
    <footer className={LANDING_LAYOUT.footer}>
      <div className={LANDING_LAYOUT.footerInner}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-semibold">{t("seo.siteName")}</p>
          <p className="text-muted-foreground text-sm">{t("footer.tagline")}</p>
        </div>
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span>{t("footer.note")}</span>
        </div>
      </div>
    </footer>
  );
}
