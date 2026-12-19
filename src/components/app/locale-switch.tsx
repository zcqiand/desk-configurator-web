"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { LOCALE_LABELS, LOCALES, swapLocalePath, type Locale } from "@/i18n/locales";
import { cn } from "@/lib/utils";

/** 语言切换：保留当前子路径（/zh/configure ↔ /en/configure）。 */
export function LocaleSwitch({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  return (
    <div className="flex items-center gap-0.5">
      {LOCALES.map((item) => (
        <Link
          key={item}
          href={swapLocalePath(pathname, item)}
          aria-current={item === locale ? "page" : undefined}
          className={cn(
            buttonVariants({
              variant: item === locale ? "secondary" : "ghost",
              size: "sm",
            }),
            "px-2",
          )}
        >
          {LOCALE_LABELS[item]}
        </Link>
      ))}
    </div>
  );
}
