import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/locales";
import { getTranslator } from "@/i18n/translator";
import { LANDING_LAYOUT } from "@/landing/layout";
import { normalizePhone } from "@/rfq/whatsapp";

/** 页脚：品牌、主张、联系与免责说明。 */
export function SiteFooter({
  locale,
  whatsappPhone,
}: {
  locale: Locale;
  whatsappPhone: string;
}) {
  const t = getTranslator(locale);
  const digits = normalizePhone(whatsappPhone);
  return (
    <footer className={LANDING_LAYOUT.footer}>
      <div className={LANDING_LAYOUT.footerInner}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-semibold">{t("seo.siteName")}</p>
          <p className="text-muted-foreground text-sm">{t("footer.tagline")}</p>
        </div>
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <Button asChild variant="link" size="sm" className="text-xs">
            <a href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer">
              {t("whatsapp.button")} · {digits}
            </a>
          </Button>
          <span>{t("footer.note")}</span>
        </div>
      </div>
    </footer>
  );
}
