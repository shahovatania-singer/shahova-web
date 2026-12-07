import type { Locale } from "@/i18n/config";
import { dictionaries, fmt } from "@/i18n/dictionaries";
import type { FormatId } from "@/i18n/types";
import {
  FORMAT_VIDEOS,
  HERO_VIDEOS,
  LIVE_VIDEOS,
  type Video,
} from "@/constants/videos";
import {
  CONTACT,
  OG_IMAGE,
  PROFILES,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
} from "@/lib/site";

/**
 * What search engines read about the page: the JSON-LD graph in page.tsx and
 * the video entries in sitemap.ts. Both are built from the same lists the
 * page renders (src/constants/videos.ts) and the same dictionaries, so a
 * clip added to the site shows up here without a second edit.
 */

const FORMAT_ORDER: FormatId[] = ["solo", "duo", "trio", "full-band"];

/** The language's home page, e.g. https://www.shahova.com/ru */
export function pageUrl(lang: Locale) {
  return `${SITE_URL}/${lang}`;
}

/** ISO 8601 duration: 208 → "PT3M28S". */
function isoDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `PT${m ? `${m}M` : ""}${s}S`;
}

function slug(text: string) {
  return encodeURIComponent(text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-"));
}

export interface SeoVideo {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  content: string;
  duration: number;
  uploaded: string;
}

/**
 * Every video on the page, with a title and description in the page's
 * language. Titles name the song and the artist; descriptions add what a
 * client searches for (weddings, events, Haifa, Israel).
 */
export function pageVideos(lang: Locale): SeoVideo[] {
  const t = dictionaries[lang];
  const base = pageUrl(lang);

  const fromList = (v: Video, section: string): SeoVideo => {
    const copy = t.meta.video[v.kind];
    const title = v.searchTitle ?? v.title;
    let description = fmt(copy.description, { title });
    if (v.award) description += ` ${t.meta.award}`;
    return {
      id: `${base}#video-${section}-${slug(title)}`,
      name: fmt(copy.name, { title }),
      description,
      thumbnail: absoluteUrl(v.image),
      content: absoluteUrl(v.video),
      duration: v.duration,
      uploaded: v.uploaded,
    };
  };

  const formats = FORMAT_ORDER.map((id): SeoVideo => {
    const clip = FORMAT_VIDEOS[id];
    const copy = t.format.items[id];
    return {
      id: `${base}#video-format-${id}`,
      name: fmt(t.meta.video.format.name, { title: copy.title }),
      description: fmt(t.meta.video.format.description, {
        text: copy.intro[0],
      }),
      thumbnail: absoluteUrl(clip.image),
      content: absoluteUrl(clip.video),
      duration: clip.duration,
      uploaded: clip.uploaded,
    };
  });

  return [
    ...HERO_VIDEOS.map((v) => fromList(v, "hero")),
    ...formats,
    ...LIVE_VIDEOS.map((v) => fromList(v, "live")),
  ];
}

const ARTIST_ID = `${SITE_URL}/#artist`;
const BUSINESS_ID = `${SITE_URL}/#business`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/**
 * The schema.org graph for one language's page:
 *
 * - Person: the artist, with her award and profiles elsewhere (sameAs), so
 *   Google can tie the site to the YouTube, Spotify and Apple Music pages.
 * - EntertainmentBusiness: the bookable service, a local business in Haifa
 *   serving all of Israel, with the four formats as its offers.
 * - WebSite and WebPage: the page's language and what it is about.
 * - VideoObject: one per clip, with a localized title and description.
 *
 * The Person, business and website use the same @id in every language, so
 * the three pages describe one entity rather than three.
 */
export function structuredData(lang: Locale) {
  const t = dictionaries[lang];
  const url = pageUrl(lang);
  const image = absoluteUrl(OG_IMAGE.url);
  const place = {
    "@type": "PostalAddress",
    addressLocality: t.meta.city,
    addressCountry: "IL",
  };

  const offers = FORMAT_ORDER.map((id) => {
    const copy = t.format.items[id];
    return {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: `${copy.title} — ${copy.subtitle}`,
        serviceType: t.meta.serviceType,
        description: copy.intro.join(" ").replace(/\n/g, " "),
        provider: { "@id": BUSINESS_ID },
        areaServed: { "@type": "Country", name: t.meta.country },
      },
    };
  });

  const videos = pageVideos(lang).map((v) => ({
    "@type": "VideoObject",
    "@id": v.id,
    name: v.name,
    description: v.description,
    thumbnailUrl: v.thumbnail,
    contentUrl: v.content,
    uploadDate: v.uploaded,
    duration: isoDuration(v.duration),
    creator: { "@id": ARTIST_ID },
    isPartOf: { "@id": `${url}#webpage` },
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": ARTIST_ID,
        name: SITE_NAME,
        alternateName: "Шахова",
        jobTitle: t.meta.jobTitle,
        description: t.meta.description,
        url,
        image,
        award: "1st Place, London Songwriting Competition 2025 (Moonlight)",
        knowsLanguage: ["en", "ru", "uk", "es"],
        homeLocation: {
          "@type": "City",
          name: t.meta.city,
          address: place,
        },
        sameAs: PROFILES,
      },
      {
        "@type": "EntertainmentBusiness",
        "@id": BUSINESS_ID,
        name: SITE_NAME,
        description: t.meta.description,
        url,
        image,
        telephone: CONTACT.telephone,
        email: CONTACT.email,
        address: place,
        areaServed: [
          { "@type": "City", name: t.meta.city },
          { "@type": "Country", name: t.meta.country },
        ],
        founder: { "@id": ARTIST_ID },
        sameAs: PROFILES,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: t.format.heading,
          itemListElement: offers,
        },
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: ["en", "ru", "he"],
        publisher: { "@id": ARTIST_ID },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: t.meta.title,
        description: t.meta.description,
        inLanguage: lang,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": BUSINESS_ID },
        mainEntity: { "@id": ARTIST_ID },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: image,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
        },
        video: videos.map((v) => ({ "@id": v["@id"] })),
      },
      ...videos,
    ],
  };
}
