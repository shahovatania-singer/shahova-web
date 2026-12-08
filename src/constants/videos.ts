import type { FormatId } from "@/i18n/types";

/**
 * What a clip is, which picks the wording of its search-engine title and
 * description (`meta.video` in the dictionaries).
 *
 * - `clip`: a music video.
 * - `live`: footage from a performance.
 * - `showreel`: a compilation.
 */
export type VideoKind = "clip" | "live" | "showreel";

export interface Video {
  /**
   * The card's caption, as designed. Stays in Latin (or the song's own
   * script) in every language. Cards show it in capitals, so its case only
   * matters to search engines.
   */
  title: string;
  /** The song's proper title for search engines, where the caption differs. */
  searchTitle?: string;
  /** The poster and card picture. */
  image: string;
  video: string;
  kind: VideoKind;
  /** Whole seconds, from ffprobe. Update it when a file is replaced. */
  duration: number;
  /** When the file was first committed, from git. Update it when a file is replaced. */
  uploaded: string;
  /** The song won the London Songwriting Competition; its description says so. */
  award?: boolean;
}

const JULY_3 = "2026-07-03T22:33:28+03:00";
const JULY_13 = "2026-07-13T23:28:06+03:00";

/** The hero marquee, in the order it scrolls. */
export const HERO_VIDEOS: Video[] = [
  {
    title: "Summer in Hawaii",
    image: "/image/Summer in Hawaii clip.webp",
    video: "/video/Summer in Hawaii clip.mp4",
    kind: "clip",
    duration: 140,
    uploaded: JULY_3,
  },
  {
    title: "Hypnotize",
    image: "/image/Hypnotize clip.webp",
    video: "/video/Hypnotize clip.mp4",
    kind: "clip",
    duration: 171,
    uploaded: JULY_3,
  },
  {
    title: "Moonlight",
    image: "/image/Moonlight.webp",
    video: "/video/Moonlight.mp4",
    kind: "clip",
    duration: 208,
    uploaded: JULY_13,
    award: true,
  },
  {
    title: "Весняним дощем",
    image: "/image/Весняним дощем clip.webp",
    video: "/video/Весняним дощем clip.mp4",
    kind: "clip",
    duration: 156,
    uploaded: JULY_3,
  },
  {
    title: "Haifa, Haifa",
    image: "/image/Haifa, Haifa clip.webp",
    video: "/video/Haifa, Haifa clip.mp4",
    kind: "clip",
    duration: 203,
    uploaded: JULY_3,
  },
  {
    title: "Cover songs by SHAHOVA",
    image: "/image/Cover songs by SHAHOVA clip.webp",
    video: "/video/Cover songs by SHAHOVA clip.mp4",
    kind: "showreel",
    duration: 229,
    uploaded: JULY_3,
  },
  {
    title: "Tainted Love",
    image: "/image/Tainted Love clip.webp",
    video: "/video/Tainted Love clip.mp4",
    kind: "clip",
    duration: 81,
    uploaded: JULY_3,
  },
  {
    title: "Parlo Miro",
    image: "/image/Parlo miro clip.webp",
    video: "/video/Parlo Miro clip.mp4",
    kind: "clip",
    duration: 155,
    uploaded: JULY_3,
  },
  {
    title: "All I Want for Christmas",
    image: "/image/All I want for Christmas clip.webp",
    video: "/video/All I want for Christmas clip.mp4",
    kind: "clip",
    duration: 149,
    uploaded: JULY_3,
  },
  {
    title: "Birthday Party",
    image: "/image/Birthday Party clip.webp",
    video: "/video/Birthday Party clip.mp4",
    kind: "clip",
    duration: 309,
    uploaded: JULY_3,
  },
  {
    title: "Stolen Dance",
    image: "/image/Stolen Dance clip.webp",
    video: "/video/Stolen Dance clip.mp4",
    kind: "clip",
    duration: 145,
    uploaded: JULY_3,
  },
  {
    title: "Too Loud",
    image: "/image/Too Loud.webp",
    video: "/video/Too Loud.mp4",
    kind: "clip",
    duration: 242,
    uploaded: JULY_13,
  },
  {
    title: "Summer",
    image: "/image/Summer clip.webp",
    video: "/video/Summer clip.mp4",
    kind: "clip",
    duration: 190,
    uploaded: JULY_3,
  },
];

/** The Live section's grid. */
export const LIVE_VIDEOS: Video[] = [
  {
    title: "Solo Performance",
    image: "/image/Solo Performance.webp",
    video: "/video/Solo Performance.mp4",
    kind: "live",
    duration: 19,
    uploaded: JULY_3,
  },
  {
    title: "Let It Snow",
    image: "/image/Let It Snow L.webp",
    video: "/video/Let It Snow.mp4",
    kind: "live",
    duration: 52,
    uploaded: JULY_3,
  },
  {
    title: "Fly Me to the Moon",
    image: "/image/Fly me to the moon.webp",
    video: "/video/Fly me to the moon.mp4",
    kind: "live",
    duration: 38,
    uploaded: JULY_3,
  },
  {
    title: "S'Wonderful",
    searchTitle: "'S Wonderful",
    image: "/image/S'Wonderful.webp",
    video: "/video/S'Wonderful.mp4",
    kind: "live",
    duration: 71,
    uploaded: JULY_3,
  },
  {
    title: "Celebration Party",
    image: "/image/Celebration Party.webp",
    video: "/video/Celebration Party.mp4",
    kind: "live",
    duration: 24,
    uploaded: JULY_3,
  },
  {
    title: "Full Band",
    image: "/image/Full Band.webp",
    video: "/video/Full Band.mp4",
    kind: "live",
    duration: 31,
    uploaded: JULY_3,
  },
  {
    title: "Sway",
    image: "/image/Sway m.webp",
    video: "/video/Sway.mp4",
    kind: "live",
    duration: 161,
    uploaded: JULY_3,
  },
  {
    title: "All I Want for Christmas",
    image: "/image/All I want for Christmas.webp",
    video: "/video/All I want for Christmas.mp4",
    kind: "live",
    duration: 52,
    uploaded: JULY_3,
  },
];

/**
 * The clips Format plays over its photos, one per format. The format's name
 * and text come from the dictionaries (`format.items`).
 */
export const FORMAT_VIDEOS: Record<
  FormatId,
  { image: string; video: string; duration: number; uploaded: string }
> = {
  // Solo, Duo and Trio were replaced by the 4:3 edits in 0c78b67, Full Band
  // again on 2026-12-08.
  solo: {
    image: "/image/Solo.webp",
    video: "/video/format/SOLO.mp4",
    duration: 15,
    uploaded: "2026-12-07T19:45:14+02:00",
  },
  duo: {
    image: "/image/Duo.webp",
    video: "/video/format/DUO.mp4",
    duration: 43,
    uploaded: "2026-12-07T19:45:14+02:00",
  },
  trio: {
    image: "/image/Trio.webp",
    video: "/video/format/TRIO.mp4",
    duration: 42,
    uploaded: "2026-12-07T19:45:14+02:00",
  },
  "full-band": {
    image: "/image/Full BandF.webp",
    video: "/video/format/FULL BAND.mp4",
    duration: 31,
    uploaded: "2026-12-08T19:17:47+02:00",
  },
};
