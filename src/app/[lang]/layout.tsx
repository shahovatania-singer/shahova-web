import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Geist, Geist_Mono } from "next/font/google";
import { AudioPlayerProvider } from "@/context/AudioPlayerContext";
import { I18nProvider } from "@/context/I18nContext";
import { LOCALES, isLocale, localeDir } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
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

  return {
    title: "SHAHOVA",
    description: dictionaries[lang].meta.description,
    alternates: {
      canonical: `/${lang}`,
      languages: {
        ...Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])),
        "x-default": "/",
      },
    },
  };
}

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
      </body>
    </html>
  );
}
