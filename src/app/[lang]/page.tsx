import Loading from "@/components/Loading";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Music from "@/components/Music";
import Live from "@/components/Live";
import Experience from "@/components/Experience";
import Gallery from "@/components/Gallery";
import Format from "@/components/Format";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import StickyPlayer from "@/components/StickyPlayer";
import { StarsBackground } from "@/components/StarsBackground";
import { isLocale } from "@/i18n/config";
import { structuredData } from "@/lib/seo";

export default async function Home({ params }: PageProps<"/[lang]">) {
  // The route's language is right here: this only feeds the JSON-LD, which
  // crawlers read per URL. Components still take theirs from useI18n().
  const { lang } = await params;
  const jsonLd = isLocale(lang) ? structuredData(lang) : null;

  return (
    <main className="relative min-h-screen flex flex-col text-white selection:bg-red-600 selection:text-white bg-black">
      {jsonLd && (
        <script
          type="application/ld+json"
          // "<" escaped so no string in the data can close the script tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <StarsBackground starColor="#cccccc">
        {/* Loading Screen */}
        <Loading />

        {/* Noise Overlay */}
        <div className="absolute inset-0 bg-noise opacity-30 pointer-events-none mix-blend-overlay z-50"></div>

        {/* Header */}
        <Header />

        {/* Hero Section */}
        <Hero />

        {/* About Section */}
        <About />

        {/* Format Section */}
        <Format />

        {/* Music Section */}
        <Music />

        {/* Live Section */}
        <Live />

        {/* Experience Section */}
        <Experience />

        {/* Gallery Section */}
        <Gallery />

        {/* Contact Section */}
        <Contact />

        {/* Footer */}
        <Footer />

        {/* Sticky Player */}
        <StickyPlayer />
      </StarsBackground>
    </main>
  );
}
