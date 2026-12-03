/**
 * The site's languages. Each one is its own statically rendered route
 * (`/en`, `/ru`, `/he`); `src/proxy.ts` sends a bare `/` to the visitor's
 * language.
 */
export const LOCALES = ["en", "ru", "he"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/**
 * Remembers a language picked in the switcher. It outranks the browser's
 * Accept-Language when the proxy resolves `/`, so a visitor who chose Hebrew on
 * an English browser comes back to Hebrew.
 */
export const LOCALE_COOKIE = "NEXT_LOCALE";

/** What the header switcher shows, and the name screen readers hear. */
export const LANGUAGES: Record<Locale, { code: string; name: string }> = {
  en: { code: "EN", name: "English" },
  ru: { code: "RU", name: "Русский" },
  he: { code: "HE", name: "עברית" },
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function localeDir(locale: Locale): "ltr" | "rtl" {
  return locale === "he" ? "rtl" : "ltr";
}

/** Matches the locale segment at the start of a path, e.g. `/ru` or `/he/`. */
export const LOCALE_PREFIX = new RegExp(`^/(?:${LOCALES.join("|")})(?=/|$)`);

/**
 * Picks the best supported language from an Accept-Language header, honouring
 * the q-weights the browser sends. Regional variants count for their language
 * (`ru-UA` is Russian), and `iw`, the code Hebrew had before 1989 that some
 * browsers still send, counts as Hebrew.
 */
export function negotiateLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE;

  const ranked = acceptLanguage
    .split(",")
    .map((part, order) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return {
        language: tag.trim().toLowerCase().split("-")[0],
        weight: q ? Number(q.slice(2)) : 1,
        order,
      };
    })
    .filter(({ language, weight }) => language && weight > 0)
    .sort((a, b) => b.weight - a.weight || a.order - b.order);

  for (const { language } of ranked) {
    const normalized = language === "iw" ? "he" : language;
    if (isLocale(normalized)) return normalized;
  }
  return DEFAULT_LOCALE;
}
