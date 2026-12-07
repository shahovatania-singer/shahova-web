"use client";

import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, AnimatePresence, frame, cancelFrame } from "framer-motion";
import Reveal from "./Reveal";
import FormatVideo from "./FormatVideo";
import { FORMAT_VIDEOS } from "@/constants/videos";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usePageVisible } from "@/hooks/usePageVisible";
import { useRevealArmed } from "@/hooks/useRevealArmed";
import { useI18n } from "@/context/I18nContext";
import type { FormatCopy, FormatId } from "@/i18n/types";
import { cn } from "@/lib/utils";

/**
 * Below `lg` the list and the photo can't sit side by side, so instead of the
 * image stack each format opens its own photo directly beneath its row, like a
 * dropdown. Switching formats collapses the old photo and opens the new one in
 * the same transition, so the list's total height stays constant.
 */
const PANEL_MS = 450;
const PANEL_TRANSITION = {
  duration: PANEL_MS / 1000,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

/** Tailwind's `lg` — where the side-by-side layout takes over. */
const DESKTOP_QUERY = "(min-width: 64rem)";

/** The fixed header is `h-16`; a selected row should settle clear of it. */
const HEADER_HEIGHT = 64;
const HEADER_CLEARANCE = HEADER_HEIGHT + 16;

/** Breathing room between an opened photo and the bottom of the viewport. */
const BOTTOM_GAP = 16;

/**
 * Keeps a just-selected format in view while the photos resize.
 *
 * Picking a format below the open one collapses the photo above it, which
 * drags the selected row upward — on a phone, far enough to slide it under the
 * header or off the screen. For the length of the transition this nudges the
 * page so the row never rises above the header, and scrolls down to reveal the
 * opening photo if it would end below the fold. The row is otherwise left to
 * move naturally. It runs in framer-motion's postRender step so it measures the
 * heights framer has just written rather than last frame's, and gives way as
 * soon as the reader scrolls.
 *
 * It stops once the transition time is up *and* the layout has stopped moving,
 * not on a timer alone: on a slow phone a dropped frame can land the final
 * height after the nominal end, and that last jump is the one that matters.
 *
 * Returns a function that stops it early.
 */
function followSelection(item: HTMLElement): () => void {
  const start = performance.now();
  let lastTop = NaN;
  let lastHeight = NaN;

  const step = () => {
    if (!item.isConnected) return stop();

    const { top, bottom } = item.getBoundingClientRect();
    const overflow = bottom - (window.innerHeight - BOTTOM_GAP);

    let dy = 0;
    if (top < HEADER_CLEARANCE) dy = top - HEADER_CLEARANCE;
    else if (overflow > 0) dy = Math.min(overflow, top - HEADER_CLEARANCE);

    // "instant" overrides the `scroll-behavior: smooth` set on <html>.
    if (dy !== 0) window.scrollBy({ top: dy, behavior: "instant" });

    // offsetTop/offsetHeight are layout positions, unaffected by the scroll
    // above, so they only stop changing once the photos have finished resizing.
    const settled =
      item.offsetTop === lastTop && item.offsetHeight === lastHeight;
    lastTop = item.offsetTop;
    lastHeight = item.offsetHeight;

    const elapsed = performance.now() - start;
    if ((elapsed > PANEL_MS && settled) || elapsed > PANEL_MS + 1000) stop();
  };

  const stop = () => {
    cancelFrame(step);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("touchmove", stop);
  };

  frame.postRender(step, true);
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  // touchmove as well: when the sequence moves on by itself, a finger may
  // already be down and dragging.
  window.addEventListener("touchmove", stop, { passive: true });
  return stop;
}

/**
 * The section counts as active while it overlaps the middle half of the
 * viewport. Measured against the viewport rather than as a share of the
 * section, so it means the same thing on a phone, where the list is taller
 * than the screen, as on a desktop.
 */
const ACTIVE_BAND = "-25% 0px -25% 0px";

/** Whether at least half of an element is on screen, below the header. */
function isMostlyOnScreen(el: HTMLElement) {
  const { top, bottom, height } = el.getBoundingClientRect();
  if (height === 0) return false;
  const visible =
    Math.min(bottom, window.innerHeight) - Math.max(top, HEADER_HEIGHT);
  return visible >= height / 2;
}

/**
 * The box the section's single <video> lives in (see the note in Format). It
 * is created outside React's tree so it can be carried from one photo to
 * another without the element inside being torn down.
 */
function createVideoHost() {
  if (typeof document === "undefined") return null;
  const host = document.createElement("div");
  host.className = "absolute inset-0";
  return host;
}

function moveInto(host: HTMLElement, slot: HTMLElement) {
  if (host.parentElement === slot) return;

  const video = host.querySelector("video");
  const wasPlaying = !!video && !video.paused;
  slot.appendChild(host);
  // Chrome pauses a media element the moment it leaves the document, even
  // when it is put straight back.
  if (wasPlaying) video.play().catch(() => {});
}

/**
 * The media for each format. The words — the row's title and subtitle and
 * everything in the MORE popup — are in the dictionaries under `format.items`.
 * `sectionGap` is the space between the popup's sub-sections.
 */
const FORMATS: {
  id: FormatId;
  thumbnail: string;
  mainImage: string;
  video: string;
  sectionGap: string;
}[] = [
  {
    id: "solo",
    thumbnail: "/image/Solo.webp",
    mainImage: "/image/Solo.webp",
    video: FORMAT_VIDEOS.solo.video,
    sectionGap: "mb-6",
  },
  {
    id: "duo",
    thumbnail: "/image/Duo.webp",
    mainImage: "/image/Duo.webp",
    video: FORMAT_VIDEOS.duo.video,
    sectionGap: "mb-8",
  },
  {
    id: "trio",
    thumbnail: "/image/Trio.webp",
    mainImage: "/image/Trio.webp",
    video: FORMAT_VIDEOS.trio.video,
    sectionGap: "mb-8",
  },
  {
    id: "full-band",
    thumbnail: "/image/Full BandF.webp",
    mainImage: "/image/Full BandF.webp",
    video: FORMAT_VIDEOS["full-band"].video,
    sectionGap: "mb-8",
  },
];

/** Renders a "\n" in dictionary text as a line break. */
function Lines({ text }: { text: string }) {
  return text.split("\n").map((line, i) => (
    <React.Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </React.Fragment>
  ));
}

function FormatDetails({
  copy,
  sectionGap,
}: {
  copy: FormatCopy;
  sectionGap: string;
}) {
  return (
    <>
      <p className="text-red-600 uppercase tracking-widest text-sm font-semibold mb-2">
        {copy.kicker}
      </p>
      {/* Russian headings ("СОЛЬНОЕ ВЫСТУПЛЕНИЕ") are wider than the popup on
          a phone: a step smaller there, and hyphenated if still too wide. */}
      <h3 className="text-4xl md:text-5xl max-sm:[&:lang(ru)]:text-[2rem] hyphens-auto font-black text-white mb-8 leading-[0.85] tracking-tighter uppercase">
        {copy.heading}
      </h3>
      {copy.intro.map((text, i) => (
        <p
          key={i}
          className={cn(
            "text-gray-300 leading-relaxed text-lg",
            i < copy.intro.length - 1 ? "mb-4" : "mb-8",
          )}
        >
          <Lines text={text} />
        </p>
      ))}
      {copy.sections.map((section, i) => (
        <React.Fragment key={i}>
          <h4 className="text-white font-bold text-xl mb-3 uppercase tracking-wide">
            {section.heading}
          </h4>
          <p
            className={cn(
              "text-gray-300 leading-relaxed text-lg",
              i < copy.sections.length - 1 && sectionGap,
            )}
          >
            {section.body}
          </p>
        </React.Fragment>
      ))}
    </>
  );
}

export default function Format() {
  const { t, dir } = useI18n();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = FORMATS[selectedIndex];
  const selectedCopy = t.format.items[selected.id];

  const [activePopup, setActivePopup] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActivePopup(null);
      }
    };

    if (activePopup) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activePopup]);

  /*
    Video. Every format still renders its photo; one <video> is laid over the
    selected format's photo and plays the clips in order — Solo, Duo, Trio,
    Full Band, then round again — for as long as the section is active.

    It is deliberately a single element that gets moved, not one per format.
    Browsers (Safari above all) only let sound start from a tap, and they
    remember that per element: once the viewer has unmuted this one it may
    carry its sound into the next clip, where a freshly mounted element would
    be forced back to silence. So `videoHost`, a plain DOM box outside React's
    tree, is appended into whichever photo's slot is current, and FormatVideo
    is portalled into it, where it never unmounts.
  */
  const sectionRef = useRef<HTMLElement>(null);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [videoHost] = useState(createVideoHost);

  // Both layouts are always in the DOM, one of them hidden by CSS, so each has
  // its own slots (`data-video-slot`) and the layout is part of the key.
  const slotKey =
    isDesktop === null
      ? null
      : `${isDesktop ? "side" : "stacked"}:${selected.id}`;

  // No dependency list on purpose. It is one lookup, and re-checking after
  // every render means a panel framer-motion swaps out mid-animation can never
  // leave the video stranded in a slot that is on its way out.
  useLayoutEffect(() => {
    if (!videoHost || !slotKey) return;
    const slot = sectionRef.current?.querySelector<HTMLElement>(
      `[data-video-slot="${slotKey}"]`,
    );
    if (slot) moveInto(videoHost, slot);
  });

  // "Active": on screen, once the loading screen has lifted (the same gate the
  // scroll reveals use), in a visible tab, and not behind the MORE popup.
  const contentRef = useRef<HTMLDivElement>(null);
  const entry = useIntersectionObserver(contentRef, { rootMargin: ACTIVE_BAND });
  const introDone = useRevealArmed();
  const pageVisible = usePageVisible();
  const active =
    introDone && pageVisible && !!entry?.isIntersecting && !activePopup;

  const [paused, setPaused] = useState(false);

  const stopFollowRef = useRef<(() => void) | null>(null);

  const show = (index: number, follow: boolean) => {
    setSelectedIndex(index);

    // The inline photos only exist in the stacked layout.
    if (!follow || isDesktop !== false) return;
    const row = sectionRef.current?.querySelector<HTMLElement>(
      `[data-format="${FORMATS[index].id}"]`,
    );
    if (!row) return;
    stopFollowRef.current?.();
    stopFollowRef.current = followSelection(row);
  };

  const handleSelect = (index: number) => {
    // Picking a format is also asking to watch it.
    setPaused(false);
    show(index, true);
  };

  const handleEnded = () => {
    // In the stacked layout the open clip sits one row lower each time. Keep
    // it in view for someone who is watching it, but never scroll the page
    // under a reader whose attention is somewhere else.
    const watching = !!videoHost && isMostlyOnScreen(videoHost);
    show((selectedIndex + 1) % FORMATS.length, watching);
  };

  return (
    <section
      ref={sectionRef}
      id="format"
      className="relative w-full z-10 py-24 px-8 max-w-[1440px] mx-auto flex flex-col mb-20"
    >
      {/* Top Label */}
      <Reveal className="mb-6">
        <p className="text-xs font-semibold tracking-[0.15em] text-gray-300 uppercase">
          {t.format.label}
        </p>
      </Reveal>

      {/* Heading */}
      <Reveal className="mb-12 md:mb-24">
        <h2
          className="text-[12vw] md:text-[8vw] lg:text-[7vw] font-black leading-[0.85] tracking-tighter uppercase"
          style={{ textShadow: "0px 0px 40px rgba(255,255,255,0.4)" }}
        >
          {t.format.heading}
        </h2>
      </Reveal>

      {/* Content Columns */}
      <div
        ref={contentRef}
        className="flex flex-col lg:flex-row gap-20 lg:gap-12 xl:gap-20 items-center lg:items-stretch w-full"
      >
        {/* Left Column - List.
            overflow-anchor is off so Chrome's scroll anchoring doesn't also
            shift the page while the photos resize — followSelection owns that,
            and this keeps Chrome and Safari behaving the same.

            Beside the photos the list and the stack share one height: the
            taller of the list and a 4:3 card as wide as the stack's column.
            When the card is the taller, justify-between spreads the rows so
            the first and last line up with its edges. */}
        <div className="w-full lg:w-[30%] lg:flex-shrink-0 flex flex-col gap-4 lg:justify-between [overflow-anchor:none]">
          {FORMATS.map((format, index) => {
            const isSelected = index === selectedIndex;
            const copy = t.format.items[format.id];

            return (
              // Wrapped rather than made the Reveal itself: the row has its
              // own `transition-all`, which would fight the reveal's fade.
              <Reveal key={format.id}>
                <div
                  data-format={format.id}
                  onClick={() => !isSelected && handleSelect(index)}
                  className={`transition-all duration-300 border-2 ${
                    isSelected
                      ? "border-red-600 bg-red-600/5 cursor-default"
                      : "border-transparent hover:border-white/10 hover:bg-white/5 cursor-pointer"
                  }`}
                >
                  {/* Compact from lg to xl, where the 96px rows would make the
                      list taller than the 4:3 card the column has room for,
                      and the card would have to crop the video to match.
                      There the thumbnail scales with the viewport so the list
                      comes out as tall as the card: the card is
                      0.75 × (0.7 × (100vw − 64px) − 96px) = 52.5vw − 105.6px
                      tall, the list 4 × (thumbnail + 28px) + 48px, which
                      solves to 13.125vw − 66.4px, kept between 64 and 96px.
                      Change it with the list width, gaps or row padding. */}
                  <div className="flex items-center gap-4 md:gap-6 lg:gap-4 xl:gap-6 p-3 md:p-4 lg:p-3 xl:p-4">
                    {/* Thumbnail */}
                    <div
                      className={`relative w-16 h-16 md:w-24 md:h-24 lg:w-[clamp(4rem,13.125vw_-_4.15rem,6rem)] lg:h-[clamp(4rem,13.125vw_-_4.15rem,6rem)] xl:w-24 xl:h-24 bg-zinc-800 overflow-hidden flex-shrink-0 transition-all duration-300 ${!isSelected ? "grayscale opacity-50" : ""}`}
                    >
                      <Image
                        src={format.thumbnail}
                        alt={copy.title}
                        fill
                        sizes="(max-width: 768px) 64px, 96px"
                        className="object-cover"
                      />
                    </div>

                    {/* Text Content */}
                    <div className="flex flex-col flex-1 justify-center min-w-0">
                      {/* Beside the photos the list is 30% wide, which leaves
                          the title 176px at 1024px and 209px at 1280px. "FULL
                          BAND" needs 189px at 36px, so on narrow desktops the
                          size follows the viewport (3.2vw) and is back to 36px
                          from 1125px. */}
                      <span
                        className={`text-2xl md:text-4xl lg:text-[length:min(3.2vw,2.25rem)] font-black leading-[0.85] tracking-tighter uppercase transition-colors truncate ${
                          isSelected ? "text-white" : "text-gray-400"
                        }`}
                      >
                        {copy.title}
                      </span>

                      {isSelected && (
                        // Wraps: a long translated subtitle pushes MORE onto
                        // its own line instead of out of the row.
                        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mt-2 md:mt-3 lg:mt-2 xl:mt-3 md:pe-4">
                          <span className="text-xs font-semibold tracking-[0.15em] text-gray-300 uppercase">
                            {copy.subtitle}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActivePopup(format.id);
                            }}
                            // className="text-xs md:text-lg font-medium tracking-widest text-white hover:text-red-600 transition-colors cursor-pointer flex-shrink-0"
                            className="text-xs font-semibold tracking-[0.15em] text-gray-300 uppercase hover:text-red-600 transition-colors cursor-pointer flex-shrink-0"
                          >
                            {t.format.more}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Inline photo and video slot — stacked layout only (see PANEL_MS) */}
                  <AnimatePresence initial={false}>
                    {isSelected && (
                      <motion.div
                        key="photo"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={PANEL_TRANSITION}
                        className="overflow-hidden lg:hidden"
                      >
                        <div className="px-3 pb-3 md:px-4 md:pb-4">
                          {/* 4:3, the shape the clips are cut to. Capped by
                              width rather than height so a short, wide screen
                              (a phone on its side) shows the whole frame
                              instead of a cropped strip. */}
                          <div className="relative w-full max-w-[calc(70svh*4/3)] mx-auto aspect-[4/3] overflow-hidden bg-zinc-900">
                            <Image
                              src={format.mainImage}
                              alt={copy.title}
                              fill
                              sizes="100vw"
                              className="object-cover object-[center_30%]"
                            />
                            <div
                              data-video-slot={`stacked:${format.id}`}
                              className="absolute inset-0"
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Right Column - Image Stack (side-by-side layout only). The cards
            behind fan out away from the list: rightward, or leftward in
            right-to-left, where the list sits on the right, into the column's
            end padding.

            The column takes all the width the list leaves, and the stack fills
            it at 4:3, the shape the clips are cut to. That card's height is
            what the row offers the list, so the two columns come out the same
            height; if the list is the taller, min-h-full stretches the card to
            match and it gives up a sliver at the sides instead. */}
        <Reveal className="relative hidden lg:block lg:flex-1 min-w-0 pe-12">
          <div className="relative w-full aspect-[4/3] min-h-full">
            {FORMATS.map((format, i) => {
              // Queue order: whatever plays next sits directly behind the front.
              const index =
                (i - selectedIndex + FORMATS.length) % FORMATS.length;
              const isFront = index === 0;

              // No `layout`: the card's size comes from the list beside it
              // and must change in the same frame, not animate after it.
              return (
                <motion.div
                  key={format.id}
                  initial={false}
                  animate={{
                    x: index * 32 * (dir === "rtl" ? -1 : 1),
                    zIndex: 30 - index * 10,
                    opacity: isFront ? 1 : 0.8 - index * 0.2,
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className={`absolute inset-0 overflow-hidden shadow-[0px_0px_50px_rgba(0,0,0,0.5)] bg-zinc-900 ${
                    !isFront
                      ? "border-s-[4px] border-black grayscale mix-blend-luminosity"
                      : ""
                  }`}
                >
                  <Image
                    src={format.mainImage}
                    alt={t.format.items[format.id].title}
                    fill
                    sizes="(min-width: 1440px) 840px, 58vw"
                    className="object-cover"
                  />
                  <div
                    data-video-slot={`side:${format.id}`}
                    className="absolute inset-0"
                  />
                </motion.div>
              );
            })}
          </div>
        </Reveal>
      </div>

      {/* The one video, carried between the slots above. Not rendered until the
          layout is known, so the hidden layout never loads or plays a copy. */}
      {videoHost &&
        isDesktop !== null &&
        createPortal(
          <FormatVideo
            src={selected.video}
            label={selectedCopy.title}
            active={active}
            paused={paused}
            onPausedChange={setPaused}
            onEnded={handleEnded}
          />,
          videoHost,
        )}

      {/* Modal Popup */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {activePopup && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-2xl overscroll-none"
                onClick={() => setActivePopup(null)}
              >
                <motion.div
                  initial={{ y: 50, opacity: 0, scale: 0.95 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 20, opacity: 0, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="relative w-full max-w-2xl bg-[#0f0f0f] border border-white/10 p-8 md:p-12 shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-y-auto overscroll-contain max-h-[90vh]"
                  onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
                >
                  <button
                    onClick={() => setActivePopup(null)}
                    className="absolute top-4 end-4 text-gray-500 hover:text-white transition-colors p-2"
                    aria-label={t.common.close}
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

                  <div className="mt-2 pe-4">
                    {FORMATS.filter((f) => f.id === activePopup).map((f) => (
                      <FormatDetails
                        key={f.id}
                        copy={t.format.items[f.id]}
                        sectionGap={f.sectionGap}
                      />
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
