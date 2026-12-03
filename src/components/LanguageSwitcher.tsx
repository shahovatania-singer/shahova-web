"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "@/context/I18nContext";
import { LANGUAGES, LOCALES, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

const CODE =
  "text-xs font-semibold leading-none tracking-[0.15em] uppercase";

/**
 * The header's language control: a capsule showing the current language. A
 * click widens it toward the reading direction (rightward, or leftward in
 * Hebrew) to show the other two; picking one switches the page in place.
 *
 * The capsule is absolutely positioned over an invisible copy of its closed
 * self. The copy is what the header lays out, so opening covers whatever is
 * beside the capsule rather than pushing it along.
 *
 * The widening is a grid column going from 0fr to 1fr, which a CSS transition
 * can animate without measuring anything. The other languages are links to
 * their own URLs, so they also work as plain links (new tab, no JavaScript).
 */
export default function LanguageSwitcher() {
  const { locale, t, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const others = LOCALES.filter((l) => l !== locale);

  // While open: a press anywhere else closes it, and so does Escape, which
  // also hands focus back to the button.
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const choose = (e: React.MouseEvent<HTMLAnchorElement>, next: Locale) => {
    // Let modified clicks (new tab, new window) follow the link.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setOpen(false);
    setLocale(next);
    triggerRef.current?.focus();
  };

  return (
    <div
      ref={rootRef}
      data-language-switcher
      // The header fades its nav back while this is set (see Header).
      data-open={open || undefined}
      className="relative h-8"
      onBlur={(e) => {
        // Tabbing out of the open capsule closes it.
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      {/* The closed capsule's footprint in the header row. */}
      <span
        aria-hidden
        className={cn(
          "invisible flex h-full items-center border ps-3 pe-[calc(0.75rem-0.15em)]",
          CODE,
        )}
      >
        {LANGUAGES[locale].code}
      </span>

      <div
        className={cn(
          // w-max: sized by its content, not by the placeholder it sits in.
          "absolute inset-y-0 start-0 z-10 grid w-max rounded-full border bg-black",
          "transition-[grid-template-columns,border-color] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          open
            ? "grid-cols-[auto_1fr] border-white/25"
            : "grid-cols-[auto_0fr] border-white/15 hover:border-white/35",
        )}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "flex h-full cursor-pointer items-center rounded-full ps-3 pe-[calc(0.75rem-0.15em)] text-white",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
            CODE,
          )}
        >
          <span lang={locale}>{LANGUAGES[locale].code}</span>
          <span className="sr-only">{t.language.change}</span>
        </button>

        {/* min-w-0 lets the 0fr column close all the way down. */}
        <div id={listId} inert={!open} className="min-w-0 overflow-hidden">
          <ul
            className={cn(
              "flex h-full items-center border-s border-white/15 ps-1 pe-1.5",
              "transition-opacity duration-200 motion-reduce:transition-none",
              open ? "opacity-100 delay-100" : "opacity-0",
            )}
          >
            {others.map((l) => (
              <li key={l} className="h-full">
                <a
                  href={`/${l}`}
                  hrefLang={l}
                  lang={l}
                  onClick={(e) => choose(e, l)}
                  className={cn(
                    "flex h-full items-center rounded-full px-2.5 text-gray-400 transition-colors hover:text-white",
                    "focus-visible:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
                    CODE,
                  )}
                >
                  {LANGUAGES[l].code}
                  <span className="sr-only"> {LANGUAGES[l].name}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
