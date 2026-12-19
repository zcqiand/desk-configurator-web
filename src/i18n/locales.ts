export const LOCALES = ["zh", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "zh";

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** "/configure" → "/zh/configure"；空路径或 "/" → "/zh"。 */
export function localePath(locale: Locale, path = ""): string {
  const trimmed = path.trim();
  if (trimmed === "" || trimmed === "/") return `/${locale}`;
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `/${locale}${normalized}`;
}

/** 切换语言时保留子路径：/zh/configure → /en/configure；无 locale 前缀时补上。 */
export function swapLocalePath(
  pathname: string | null | undefined,
  target: Locale,
): string {
  if (!pathname) return `/${target}`;
  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0];
  if (first !== undefined && isLocale(first)) {
    const rest = segments.slice(1).join("/");
    return rest ? `/${target}/${rest}` : `/${target}`;
  }
  return localePath(target, pathname);
}

export const LOCALE_LABELS: Record<Locale, string> = { zh: "中文", en: "EN" };

export function htmlLang(locale: Locale): string {
  return locale === "zh" ? "zh-CN" : "en-US";
}
