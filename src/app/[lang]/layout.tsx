import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AudioPlayerProvider } from "@/context/AudioPlayerContext";
import { I18nProvider } from "@/context/I18nContext";
import { LOCALES, isLocale, localeDir, type Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// One static page per language; anything else under [lang] is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const { meta } = dictionaries[lang];
  const image = { ...OG_IMAGE, alt: meta.ogImageAlt };

  return {
    // Makes every relative URL below absolute, which canonical and hreflang
    // links need to count.
    metadataBase: new URL(SITE_URL),
    title: meta.title,
    description: meta.description,
    applicationName: SITE_NAME,
    alternates: {
      canonical: `/${lang}`,
      languages: {
        ...Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])),
        // `/` sends each visitor to their own language (src/proxy.ts).
        "x-default": "/",
      },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: `/${lang}`,
      title: meta.title,
      description: meta.description,
      locale: OG_LOCALES[lang],
      alternateLocale: LOCALES.filter((l) => l !== lang).map(
        (l) => OG_LOCALES[l],
      ),
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images: [image],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        "max-image-preview": "large",
        "max-video-preview": -1,
        "max-snippet": -1,
      },
    },
  };
}

/** Open Graph wants a territory with the language. */
const OG_LOCALES: Record<Locale, string> = {
  en: "en_US",
  ru: "ru_RU",
  he: "he_IL",
};

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      dir={localeDir(lang)}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link
          rel="preload"
          as="image"
          href="/image/artist.webp"
          fetchPriority="high"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <I18nProvider initialLocale={lang}>
          <AudioPlayerProvider>{children}</AudioPlayerProvider>
        </I18nProvider>
        {/* Vercel Web Analytics: counts page views on Vercel deployments only
            (it does nothing in `next dev`). Its requests go to /_vercel/,
            which src/proxy.ts must leave alone. */}
        <Analytics />
      </body>
    </html>
  );
}
