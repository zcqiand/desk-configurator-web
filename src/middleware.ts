import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALES } from "@/i18n/locales";

const LOCALE_SET = new Set<string>(LOCALES);

/** 无 locale 前缀的路径（/、/configure 等）重定向到默认语言，保留原路径。 */
export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/").filter(Boolean)[0] ?? "";
  if (LOCALE_SET.has(first)) return NextResponse.next();
  const suffix = pathname === "/" ? "" : pathname;
  return NextResponse.redirect(new URL(`/${DEFAULT_LOCALE}${suffix}`, request.url));
}

export const config = {
  matcher: ["/((?!_next|api|fonts|favicon\\.ico|.*\\..*).*)"],
};
