import type { Metadata } from "next";
import { DEFAULT_LOCALE, LOCALES, htmlLang, localePath, type Locale } from "./locales";
import { getTranslator } from "./translator";

function normalizeOrigin(origin: string): string {
  return origin.replace(/\/+$/, "");
}

/** hreflang 语言键：zh-CN / en-US / x-default（默认语言）。 */
function languageAlternates(base: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    languages[htmlLang(locale)] = `${base}${localePath(locale)}`;
  }
  languages["x-default"] = `${base}${localePath(DEFAULT_LOCALE)}`;
  return languages;
}

export function buildSeoMetadata(locale: Locale, origin: string): Metadata {
  const base = normalizeOrigin(origin);
  const t = getTranslator(locale);
  const url = `${base}${localePath(locale)}`;
  const title = t("seo.title");
  const description = t("seo.description");
  const siteName = t("seo.siteName");
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: languageAlternates(base),
    },
    openGraph: {
      title,
      description,
      url,
      siteName,
      locale: locale === "zh" ? "zh_CN" : "en_US",
      type: "website",
    },
  };
}

/** Organization + Product 结构化数据（JSON-LD）。 */
export function buildJsonLd(locale: Locale, origin: string): string {
  const base = normalizeOrigin(origin);
  const t = getTranslator(locale);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: t("seo.siteName"),
        url: base,
      },
      {
        "@type": "Product",
        name: t("seo.productName"),
        description: t("seo.description"),
        brand: { "@type": "Brand", name: t("seo.siteName") },
        url: `${base}${localePath(locale)}`,
      },
    ],
  };
  return JSON.stringify(graph);
}
