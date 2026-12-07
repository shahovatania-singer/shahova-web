/** Inline text where some words are set in bold. */
export type Inline = string | { b: string };

/**
 * A paragraph of mixed text. `award` marks the words that open the award
 * certificate in About; each language decides which of its words those are.
 */
export type RichText = (Inline | { award: Inline[] })[];

export interface SectionCopy {
  /** The small line above the heading. */
  label: string;
  heading: string;
}

export type FormatId = "solo" | "duo" | "trio" | "full-band";

export interface FormatCopy {
  /** The row in the list. */
  title: string;
  subtitle: string;
  /** The MORE popup: a red line, the heading under it, then the text. */
  kicker: string;
  heading: string;
  /** Opening paragraphs. A "\n" inside one is a line break. */
  intro: string[];
  sections: { heading: string; body: string }[];
}

/**
 * Every string the site shows, per language. English is the reference; the
 * other dictionaries must have the same shape, which TypeScript checks.
 *
 * `{name}` and `{n}` are placeholders filled in by `fmt()`.
 */
/** A video's title and description for search results; `{title}` is its name. */
export interface VideoSeoCopy {
  name: string;
  description: string;
}

export interface Dictionary {
  /**
   * For search engines and link previews only; none of it is shown on the
   * page. Used by generateMetadata, the sitemap and the JSON-LD.
   */
  meta: {
    /** The <title>. Keep it under about 60 characters. */
    title: string;
    /** The meta description. Keep it to about 150–160 characters. */
    description: string;
    ogImageAlt: string;
    /** The artist's job title in the JSON-LD. */
    jobTitle: string;
    /** What the formats are, as a service type in the JSON-LD. */
    serviceType: string;
    city: string;
    country: string;
    /** Name and description templates for each kind of video. */
    video: Record<"clip" | "live" | "showreel" | "format", VideoSeoCopy>;
    /** Added to the description of Moonlight's video. */
    award: string;
  };
  nav: {
    about: string;
    format: string;
    music: string;
    live: string;
    experience: string;
    gallery: string;
    /** The "get in touch" link to the contact section. */
    contact: string;
    /** The mobile menu button. */
    menu: string;
  };
  /** Screen-reader text on the header's language button. */
  language: { change: string };
  common: { close: string; artistPhoto: string };
  hero: { hint: string };
  about: SectionCopy & {
    paragraphs: RichText[];
    photoAlt: string;
    awardAlt: string;
  };
  format: SectionCopy & {
    more: string;
    items: Record<FormatId, FormatCopy>;
    video: {
      label: string;
      play: string;
      pause: string;
      seek: string;
      soundOn: string;
      soundOff: string;
    };
  };
  music: SectionCopy & {
    /** Shown above every song title. */
    featured: string;
    seek: string;
    previous: string;
    next: string;
    play: string;
    pause: string;
  };
  live: SectionCopy;
  experience: SectionCopy & {
    photoAlt: string;
    items: { title: string; text: string }[];
  };
  gallery: SectionCopy & {
    photo: string;
    previous: string;
    next: string;
  };
  contact: SectionCopy & { email: string };
  /** The full-screen video player behind the hero and Live clips. */
  player: {
    close: string;
    play: string;
    pause: string;
    mute: string;
    unmute: string;
    fullscreen: string;
    seek: string;
  };
}

type Leaves<T, P extends string> = T extends string
  ? P
  : T extends readonly (infer U)[]
    ? Leaves<U, `${P}.${number}`>
    : T extends object
      ? { [K in keyof T & string]: Leaves<T[K], `${P}.${K}`> }[keyof T & string]
      : never;

/** A dotted path to one string, e.g. "hero.hint" or "experience.items.0.title". */
export type MessageId = {
  [K in keyof Dictionary & string]: Leaves<Dictionary[K], K>;
}[keyof Dictionary & string];
