"use client";

import { useI18n } from "@/context/I18nContext";
import type { Dictionary, MessageId } from "@/i18n/types";

function lookup(dict: Dictionary, id: MessageId): string {
  let node: unknown = dict;
  for (const key of id.split(".")) {
    node = (node as Record<string, unknown>)[key];
  }
  return node as string;
}

/**
 * One translated string, for server components (Hero, Contact). They render
 * once on the server, so they can't follow a language switch themselves; this
 * small client leaf does it for them.
 */
export default function Text({ id }: { id: MessageId }) {
  const { t } = useI18n();
  return <>{lookup(t, id)}</>;
}
