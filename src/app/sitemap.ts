import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n/config";
import { pageUrl, pageVideos } from "@/lib/seo";
import { OG_IMAGE, SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";

/**
 * /sitemap.xml: the three language pages, each listing the others as
 * alternates, with the page's main image and every video on it.
 *
 * Next writes these strings into the XML as they are, without escaping, so
 * text has its "&", "<" and ">" escaped here. URLs are already percent-encoded
 * by absoluteUrl().
 */
function xml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(LOCALES.map((l) => [l, pageUrl(l)])),
    "x-default": `${SITE_URL}/`,
  };

  return LOCALES.map((lang) => ({
    url: pageUrl(lang),
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 1,
    alternates: { languages },
    images: [absoluteUrl(OG_IMAGE.url)],
    videos: pageVideos(lang).map((v) => ({
      title: xml(v.name),
      description: xml(v.description),
      thumbnail_loc: v.thumbnail,
      content_loc: v.content,
      duration: v.duration,
      publication_date: v.uploaded,
      family_friendly: "yes",
      // `info` is required in practice: without it Next writes the tag as
      // <video:uploaderundefined>.
      uploader: { info: SITE_URL, content: SITE_NAME },
    })),
  }));
}
