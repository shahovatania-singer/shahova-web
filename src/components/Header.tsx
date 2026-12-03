"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LanguageSwitcher from "./LanguageSwitcher";
import { useI18n } from "@/context/I18nContext";

export default function Header() {
  const { t } = useI18n();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();

    const scrollToElement = () => {
      const element = document.getElementById(id);
      if (element) {
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY;
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    };

    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
      // Wait for the mobile menu exit animation (300ms) to finish before scrolling
      // This prevents the browser from aborting the smooth scroll due to layout shifts.
      setTimeout(scrollToElement, 300);
    } else {
      scrollToElement();
    }
  };

  const navLinks = [
    { id: "about", label: t.nav.about },
    { id: "format", label: t.nav.format },
    { id: "music", label: t.nav.music },
    { id: "live", label: t.nav.live },
    { id: "experience", label: t.nav.experience },
    { id: "gallery", label: t.nav.gallery },
  ];

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex flex-col items-center bg-black/80 backdrop-blur-md border-b border-white/5">
      <header className="flex items-center justify-between px-6 sm:px-8 h-16 max-w-[1440px] w-full">
        {/* Logo and language */}
        <div className="flex flex-shrink-0 items-center gap-4 sm:gap-5">
          <a
            href="#hero"
            onClick={(e) => handleScroll(e, "hero")}
            className="flex-shrink-0 cursor-pointer"
          >
            <img
              src="/assets/logo.svg"
              alt="DGC Logo"
              className="h-8 object-contain"
            />
          </a>
          <LanguageSwitcher />
        </div>

        {/* Desktop Navigation — from `lg`: below that the Russian labels
            (the longest of the three languages) can't fit beside the logo
            and the contact link, so the burger menu takes over.
            It fades back while the language capsule is open, since the
            capsule may be spread over its first link. */}
        <nav className="hidden lg:flex items-center gap-8 xl:gap-12 text-sm font-medium tracking-wider text-gray-300 transition-opacity duration-300 [header:has([data-language-switcher][data-open])_&]:opacity-15">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => handleScroll(e, link.id)}
              className="hover:text-white transition-colors uppercase"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right side: Get in touch & Mobile Menu Toggle */}
        <div className="flex items-center gap-5 sm:gap-8">
          <a
            href="#contact"
            onClick={(e) => handleScroll(e, "contact")}
            className="hidden lg:flex items-center gap-2 text-[10px] sm:text-sm font-medium tracking-wider cursor-pointer group"
          >
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-red-600 animate-pulse group-hover:scale-125 transition-transform"></span>
            <span className="uppercase text-gray-300 group-hover:text-white transition-colors">
              {t.nav.contact}
            </span>
          </a>

          {/* Burger Menu Button (Mobile) */}
          <button
            className="lg:hidden relative w-6 h-6 flex items-center justify-center focus:outline-none"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={t.nav.menu}
            aria-expanded={isMobileMenuOpen}
          >
            <motion.span
              initial={false}
              animate={
                isMobileMenuOpen ? { rotate: 45, y: 0 } : { rotate: 0, y: -6 }
              }
              className="absolute w-6 h-[2px] bg-gray-300"
            />
            <motion.span
              initial={false}
              animate={isMobileMenuOpen ? { opacity: 0 } : { opacity: 1 }}
              className="absolute w-6 h-[2px] bg-gray-300"
            />
            <motion.span
              initial={false}
              animate={
                isMobileMenuOpen ? { rotate: -45, y: 0 } : { rotate: 0, y: 6 }
              }
              className="absolute w-6 h-[2px] bg-gray-300"
            />
          </button>
        </div>
      </header>

      {/* Mobile Navigation Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="lg:hidden w-full overflow-hidden bg-black/95 backdrop-blur-lg border-t border-white/5"
          >
            <div className="flex flex-col items-center py-8 space-y-8">
              {navLinks.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => handleScroll(e, link.id)}
                  className="text-lg font-semibold tracking-widest text-gray-300 hover:text-white uppercase transition-colors"
                >
                  {link.label}
                </a>
              ))}

              <a
                href="#contact"
                onClick={(e) => handleScroll(e, "contact")}
                className="flex items-center space-x-3 text-lg font-semibold tracking-widest cursor-pointer group"
              >
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse group-hover:scale-125 transition-transform"></span>
                <span className="uppercase text-gray-300 group-hover:text-white transition-colors">
                  {t.nav.contact}
                </span>
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
