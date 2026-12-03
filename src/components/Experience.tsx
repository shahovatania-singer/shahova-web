"use client";

import React from "react";
import Image from "next/image";
import Reveal from "./Reveal";
import { useI18n } from "@/context/I18nContext";

export default function Experience() {
  const { t } = useI18n();

  return (
    <section
      id="experience"
      className="relative w-full z-10 py-24 px-8 max-w-[1440px] mx-auto flex flex-col mb-20"
    >
      {/* Top Label */}
      <Reveal className="mb-6">
        <p className="text-xs font-semibold tracking-[0.15em] text-gray-300 uppercase">
          {t.experience.label}
        </p>
      </Reveal>

      {/* Heading */}
      <Reveal className="mb-12 md:mb-24">
        <h2
          className="text-[12vw] md:text-[8vw] lg:text-[7vw] font-black leading-[0.85] tracking-tighter uppercase"
          style={{ textShadow: "0px 0px 40px rgba(255,255,255,0.4)" }}
        >
          {t.experience.heading}
        </h2>
      </Reveal>

      {/* Content Columns */}
      <div className="flex flex-col lg:flex-row gap-20 lg:gap-32 items-center lg:items-stretch w-full">
        {/* Image Stack. The copies behind fan out toward the text column,
            so they mirror in right-to-left. */}
        <Reveal className="relative w-full md:w-[80%] lg:w-[55%] flex-shrink-0 flex flex-col">
          {/* Third Layer */}
          <div className="absolute top-0 bottom-0 w-full translate-x-[32px] rtl:-translate-x-[32px] z-0 overflow-hidden border-s-[4px] border-black">
            <Image
              src="/image/Experience.webp"
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 80vw, 55vw"
              className="object-cover opacity-60 mix-blend-luminosity grayscale"
            />
          </div>

          {/* Second Layer */}
          <div className="absolute top-0 bottom-0 w-full translate-x-[16px] rtl:-translate-x-[16px] z-10 overflow-hidden border-s-[4px] border-black">
            <Image
              src="/image/Experience.webp"
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 80vw, 55vw"
              className="object-cover opacity-80 mix-blend-luminosity grayscale"
            />
          </div>

          {/* Main Image */}
          <div className="relative z-20 w-full aspect-[16/10] lg:aspect-auto lg:h-full min-h-[300px] bg-zinc-900 overflow-hidden shadow-[0px_0px_50px_rgba(0,0,0,0.5)]">
            <Image
              src="/image/Experience.webp"
              alt={t.experience.photoAlt}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 80vw, 55vw"
              className="object-cover"
            />
          </div>
        </Reveal>

        {/* List */}
        <div className="w-full lg:w-[45%] flex flex-col justify-center gap-14 mt-8 lg:mt-0 py-4">
          {t.experience.items.map((item, i) => (
            <Reveal key={i} className="flex flex-col gap-2">
              <span className="text-red-600 font-black tracking-widest text-lg mb-1">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-[3.5vw] sm:text-lg md:text-xl lg:text-lg xl:text-xl font-black leading-[0.85] tracking-tighter uppercase [word-spacing:0.15em]">
                {item.title}
              </h3>
              <p className="text-sm md:text-base text-gray-400 leading-snug">
                {item.text}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
