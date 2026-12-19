import type { ElectronicDetail } from "@/config/catalog";
import type { Locale } from "@/i18n/locales";
import { getTranslator } from "@/i18n/translator";

/**
 * 选配页电子件（控制器 / 手控板）官网详情卡片：
 * 展示官网卖点摘要、技术参数表与产品描述（中文原文），数据缺失时给出官网无参数提示。
 */
export function ElectronicDetailPanel({
  detail,
  locale,
}: {
  detail: ElectronicDetail;
  locale: Locale;
}) {
  const t = getTranslator(locale);
  const hasContent =
    detail.summary.length > 0 || detail.specs.length > 0 || detail.description.length > 0;

  return (
    <div className="border-border bg-muted/40 space-y-2 rounded-md border p-3 text-xs">
      {!hasContent && <p className="text-muted-foreground">{t("detail.empty")}</p>}
      {detail.summary.length > 0 && (
        <ul className="space-y-1">
          {detail.summary.map((line, index) => (
            <li key={`summary-${index}-${line}`} className="font-medium">
              {line}
            </li>
          ))}
        </ul>
      )}
      {detail.specs.length > 0 && (
        <div className="space-y-1">
          <p className="text-muted-foreground font-medium">{t("detail.specs")}</p>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
            {detail.specs.map((spec, index) => (
              <div key={`spec-${index}-${spec.label}`} className="contents">
                <dt className="text-muted-foreground">{spec.label}</dt>
                <dd className="break-words">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {detail.description.length > 0 && (
        <div className="space-y-1">
          <p className="text-muted-foreground font-medium">{t("detail.description")}</p>
          {detail.description.map((line, index) => (
            <p
              key={`desc-${index}-${line}`}
              className="text-muted-foreground leading-relaxed"
            >
              {line}
            </p>
          ))}
        </div>
      )}
      {hasContent && (
        <p className="text-muted-foreground text-[11px]">{t("detail.officialNote")}</p>
      )}
    </div>
  );
}
