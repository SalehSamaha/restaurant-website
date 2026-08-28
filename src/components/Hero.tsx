import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { useApp } from "../context/AppContext";
import { ChevronDown, Coffee } from "lucide-react";
import { siteConfig } from "../config/site";

export default function Hero() {
  const { lang, t } = useApp();
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  // The background photo drifts slower than the page scrolls (classic
  // parallax), giving the hero depth instead of scrolling flat with
  // everything else. Disabled entirely if the OS-level "reduce motion"
  // preference is on.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "25%"]);

  const hasPhoto = Boolean(siteConfig.heroImageUrl);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative overflow-hidden min-h-[92vh] flex items-end bg-kaffix-ink"
    >
      {/* Background: real photo when the client has provided one, otherwise
          a deep brand-color gradient so the hero never looks broken. */}
      <div className="absolute inset-0 overflow-hidden">
        {hasPhoto ? (
          <motion.div
            style={{ y: imageY }}
            className="absolute inset-0 -top-[10%] h-[120%] bg-cover bg-center"
            role="img"
            aria-label={lang === "ar" ? siteConfig.nameAr : siteConfig.name}
          >
            <img
              src={siteConfig.heroImageUrl}
              alt=""
              className="w-full h-full object-cover"
            />
          </motion.div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-kaffix-green via-kaffix-dark-green to-kaffix-ink" />
        )}
        {/* Gradient rising from the bottom keeps the text readable over any
            photo without hiding the image entirely. */}
        <div className="absolute inset-0 bg-gradient-to-t from-kaffix-ink via-kaffix-ink/60 to-kaffix-ink/10" />
      </div>

      <div className="relative z-10 w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 md:pb-24">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3 mb-5"
          >
            <Coffee className="w-6 h-6 text-kaffix-brass" strokeWidth={1.5} />
            <span className="text-kaffix-brass text-xs md:text-sm font-bold tracking-[0.3em] uppercase">
              {siteConfig.tagline}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl sm:text-6xl md:text-8xl font-black text-kaffix-cream tracking-tight leading-[0.95] font-[Playfair_Display]"
          >
            {lang === "ar" ? siteConfig.nameAr : siteConfig.name}
          </motion.h1>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-5 mb-8 text-base sm:text-lg md:text-xl font-medium text-kaffix-cream/80 leading-relaxed max-w-xl"
          >
            {t("slogan")}
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="flex flex-wrap items-center gap-4"
          >
            <a
              href="#menu"
              className="inline-flex items-center gap-3 rounded-full bg-kaffix-cream px-7 py-3.5 text-sm md:text-base font-black text-kaffix-ink shadow-luxe transition-all hover:bg-white hover:scale-105"
          >
              <span>{t("viewMenuBtn")}</span>
              <ChevronDown className="w-4 h-4" />
            </a>

            {/* A slim inline stat line rather than a boxed stat grid — the
                same real numbers, presented as a detail instead of a
                headline. */}
            <div className="flex items-center gap-2 text-kaffix-cream/70 text-xs sm:text-sm font-semibold">
              <span>{lang === "ar" ? "٧٠+ صنف" : "70+ items"}</span>
              <span className="text-kaffix-brass">•</span>
              <span>{lang === "ar" ? "٧ فئات" : "7 categories"}</span>
              <span className="text-kaffix-brass">•</span>
              <span>⭐ 4.8</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
