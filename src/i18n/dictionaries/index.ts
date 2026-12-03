import type { Locale } from "../config";
import type { Dictionary } from "../types";
import { en } from "./en";
import { he } from "./he";
import { ru } from "./ru";

const NBSP = " ";

/**
 * Line-breaking rules the browser doesn't know, applied once to every string
 * so the dictionaries can be written as plain text.
 *
 * - A spaced dash stays on the line of the word before it, so no line starts
 *   with "—".
 * - Russian: a one-letter word (в, к, с, и, я…) is not left hanging at the end
 *   of a line; it moves down with the word after it. Run twice because
 *   neighbouring matches overlap ("и в доме").
 */
function typeset(text: string, locale: Locale): string {
  let out = text.replace(/ — /g, `${NBSP}— `);
  if (locale === "ru") {
    const hanging = /(^|[\s«(])([а-яё]) /giu;
    out = out.replace(hanging, `$1$2${NBSP}`).replace(hanging, `$1$2${NBSP}`);
  }
  return out;
}

function typesetAll<T>(value: T, locale: Locale): T {
  if (typeof value === "string") return typeset(value, locale) as T;
  if (Array.isArray(value)) {
    return value.map((item) => typesetAll(item, locale)) as T;
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, typesetAll(item, locale)]),
    ) as T;
  }
  return value;
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: typesetAll(en, "en"),
  ru: typesetAll(ru, "ru"),
  he: typesetAll(he, "he"),
};

/** Fills `{placeholders}`: fmt("Play {name} video", { name: "Solo" }). */
export function fmt(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
