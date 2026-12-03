"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import Reveal from "./Reveal";
import { useI18n } from "@/context/I18nContext";
import type { Inline, RichText } from "@/i18n/types";

function InlineText({ parts, hover }: { parts: Inline[]; hover?: boolean }) {
  const hoverRed = hover
    ? "group-hover:text-red-600 transition-colors duration-300"
    : "";
  return parts.map((part, i) =>
    typeof part === "string" ? (
      hover ? (
        <span key={i} className={hoverRed}>
          {part}
        </span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    ) : (
      <strong key={i} className={`text-white font-bold ${hoverRed}`}>
        {part.b}
      </strong>
    ),
  );
}

/**
 * A paragraph from the dictionary. The `award` run opens the certificate; it
 * stays an inline span (a button would be an inline-block and stop the phrase
 * wrapping across lines), with the keyboard handling a button would give it.
 */
function Paragraph({ text, onAward }: { text: RichText; onAward: () => void }) {
  return text.map((part, i) =>
    typeof part === "object" && "award" in part ? (
      <span
        key={i}
        role="button"
        tabIndex={0}
        className="cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        onClick={onAward}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onAward();
          }
        }}
      >
        <InlineText parts={part.award} hover />
      </span>
    ) : (
      <InlineText key={i} parts={[part]} />
    ),
  );
}

export default function About() {
  const { t } = useI18n();
  const [showAward, setShowAward] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowAward(false);
      }
    };

    if (showAward) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showAward]);

  return (
    <section
      id="about"
      className="relative w-full z-10 py-24 px-8 max-w-[1440px] mx-auto flex flex-col mb-20"
    >
      {/* Top Label */}
      <Reveal className="mb-6 z-20">
        <p className="text-xs font-semibold tracking-[0.15em] text-gray-300 uppercase">
          {t.about.label}
        </p>
      </Reveal>

      {/* Heading */}
      <Reveal className="mb-12 md:mb-24 z-20">
        <h2
          className="text-[12vw] md:text-[8vw] lg:text-[7vw] font-black leading-[0.85] tracking-tighter uppercase"
          style={{ textShadow: "0px 0px 40px rgba(255,255,255,0.4)" }}
        >
          {t.about.heading}
        </h2>
      </Reveal>

      {/* Content Columns */}
      <div className="flex flex-col lg:flex-row gap-12 lg:gap-20 lg:items-stretch items-center w-full">
        {/* Left Column - Image */}
        <Reveal className="relative w-full sm:w-[80%] md:w-[60%] lg:w-[40%] flex-shrink-0 flex flex-col">
          <div className="relative w-full aspect-[4/5] flex-grow bg-zinc-900 overflow-hidden shadow-[0px_0px_50px_rgba(0,0,0,0.5)]">
            <Image
              src="/image/About.webp"
              alt={t.about.photoAlt}
              fill
              sizes="(max-width: 768px) 80vw, (max-width: 1024px) 60vw, 40vw"
              className="object-cover"
            />
          </div>
        </Reveal>

        {/* Right Column - Text. Each paragraph reveals on its own, so a long
            column fills in as it is read rather than all at once. */}
        <div className="w-full lg:w-[60%] flex flex-col justify-center gap-6 mt-8 lg:mt-0 py-4 text-base md:text-lg lg:text-xl text-gray-300 leading-relaxed font-medium">
          {/* Each language has its own number of paragraphs. */}
          {t.about.paragraphs.map((text, i) => (
            <Reveal key={i}>
              <p>
                <Paragraph text={text} onAward={() => setShowAward(true)} />
              </p>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Modal Popup */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {showAward && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-0 z-[60] flex items-center justify-center px-4 bg-black/80 backdrop-blur-2xl"
                onClick={() => setShowAward(false)}
              >
                {/* Close Button */}
                <button
                  onClick={() => setShowAward(false)}
                  aria-label={t.common.close}
                  className="absolute top-6 end-6 md:top-8 md:end-8 z-50 p-2 text-gray-400 hover:text-white bg-black/20 hover:bg-black/30 rounded-full transition-all"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>

                {/* Image Container */}
                <AnimatePresence mode="wait">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <motion.img
                    key="award-image"
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    src="/image/Award.webp"
                    alt={t.about.awardAlt}
                    className="max-w-[90vw] max-h-[calc(100vh-7rem)] w-auto h-auto object-contain shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  />
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
