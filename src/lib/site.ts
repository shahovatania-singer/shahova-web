/**
 * Facts about the site and the artist that search engines, link previews and
 * the structured data need. Everything here is language-neutral; the words
 * are in the dictionaries under `meta`.
 */

/**
 * The production origin. `shahova.com` redirects here (308), so this is the
 * one every canonical, hreflang, sitemap and JSON-LD URL must use.
 */
export const SITE_URL = "https://www.shahova.com";

export const SITE_NAME = "SHAHOVA";

/** The link-preview picture: 1200×630, JPEG for the widest support. */
export const OG_IMAGE = {
  url: "/image/og-shahova.jpg",
  width: 1200,
  height: 630,
} as const;

/** Shown in Contact as WhatsApp and email; repeated here for the JSON-LD. */
export const CONTACT = {
  telephone: "+972-50-932-4792",
  email: "shahova.tania20@gmail.com",
} as const;

/**
 * The artist's profiles elsewhere, for `sameAs`. They tell Google these pages
 * are the same person as this site. Keep in step with the footer's links.
 */
export const PROFILES = [
  "https://www.instagram.com/shahova_singer/",
  "https://www.youtube.com/@shahova_music",
  "https://music.apple.com/us/artist/shahova/1525596894",
  "https://open.spotify.com/user/31rdxmipck6slsyi2imcyt46mk3u",
  "https://www.facebook.com/tanya.shakh.1",
  "https://t.me/Shahova_singer",
] as const;

/**
 * An absolute URL for a path in `public/`, with spaces, Cyrillic and
 * apostrophes ("S'Wonderful") escaped, as the sitemap format requires.
 */
export function absoluteUrl(path: string) {
  return new URL(encodeURI(path).replace(/'/g, "%27"), SITE_URL).href;
}
