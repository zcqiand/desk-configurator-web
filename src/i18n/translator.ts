import i18next from "i18next";
import type { TFunction } from "i18next";
import { DEFAULT_LOCALE, type Locale } from "./locales";
import { RESOURCES } from "./resources";

const translators = new Map<Locale, TFunction>();

/** 每 locale 一个同步初始化的 i18next 实例（资源内置，RSC 与客户端同源）。 */
export function getTranslator(locale: Locale): TFunction {
  const cached = translators.get(locale);
  if (cached) return cached;
  const instance = i18next.createInstance();
  instance.init({
    lng: locale,
    fallbackLng: DEFAULT_LOCALE,
    resources: { [locale]: { translation: RESOURCES[locale] } },
    interpolation: { escapeValue: false },
    initAsync: false,
  });
  const t = instance.t.bind(instance) as TFunction;
  translators.set(locale, t);
  return t;
}
