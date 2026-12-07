"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  LOCALE_COOKIE,
  LOCALE_PREFIX,
  localeDir,
  type Locale,
} from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import type { Dictionary } from "@/i18n/types";

interface I18nValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  /** The current language's strings. */
  t: Dictionary;
  setLocale: (next: Locale) => void;
}

const I18nContext = createContext<I18nValue | null>(null);

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Holds the page's language. The server renders each language at its own URL,
 * and this starts from that one; after that, switching happens here, in
 * place, without a navigation.
 *
 * That is deliberate. `[lang]` is the root layout's segment, so letting the
 * router move from /en to /ru would be a full page load: the loading screen
 * would play again, the music would stop and the reader would lose their
 * place. Instead every dictionary ships to the client (a few kilobytes of
 * text), and switching swaps the strings, flips `lang`/`dir` on <html> and
 * rewrites the URL with replaceState so a reload or a shared link opens the
 * same language.
 */
export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState(initialLocale);

  const setLocale = useCallback((next: Locale) => {
    // Written straight to the DOM inside the click, so the new direction and
    // the new text land in the same frame.
    const root = document.documentElement;
    root.lang = next;
    root.dir = localeDir(next);
    // The tab title too: it is the one piece of metadata a visitor sees.
    document.title = dictionaries[next].meta.title;

    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${ONE_YEAR}; samesite=lax`;

    const { pathname, search, hash } = window.location;
    const rest = pathname.replace(LOCALE_PREFIX, "");
    // replaceState rather than pushState: changing language isn't a step the
    // Back button should undo. Next.js keeps its own history state across it.
    window.history.replaceState(null, "", `/${next}${rest}${search}${hash}`);

    setLocaleState(next);
  }, []);

  const value = useMemo(
    () => ({
      locale,
      dir: localeDir(locale),
      t: dictionaries[locale],
      setLocale,
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <I18nProvider>");
  return value;
}
