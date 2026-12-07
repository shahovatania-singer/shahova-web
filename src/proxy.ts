import { NextResponse, type NextRequest } from "next/server";
import {
  LOCALE_COOKIE,
  LOCALE_PREFIX,
  isLocale,
  negotiateLocale,
} from "@/i18n/config";

/**
 * Every page lives under a language prefix. A request without one — usually
 * the bare `/` — is redirected to the language the visitor last picked in the
 * switcher, or failing that the best match for their browser's languages.
 *
 * The redirect is temporary (307) because the answer depends on who is asking.
 * The browser keeps any `#section` fragment across it.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (LOCALE_PREFIX.test(pathname)) return;

  const chosen = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale =
    chosen && isLocale(chosen)
      ? chosen
      : negotiateLocale(request.headers.get("accept-language"));

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next's own files, Vercel's (/_vercel/insights/view is where Web
  // Analytics sends page views; redirecting it would lose them), and anything
  // with an extension: everything in public/ (images, video, audio, the logo),
  // the favicon, robots.txt and sitemap.xml.
  matcher: ["/((?!_next/|_vercel/|.*\\..*).*)"],
};
