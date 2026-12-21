"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface HeroSlide {
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    src: "/i1 (1).jpg",
    alt: "Mountain valley and evergreen forest travel destination",
    eyebrow: "Tourist Visas",
    title: "Explore Global Destinations",
  },
  {
    src: "/i2 (2).jpg",
    alt: "Mount Rushmore landmark and heritage avenue",
    eyebrow: "Visit Visas",
    title: "Seamless Cross-Border Travel",
  },
  {
    src: "/i1 (2).jpg",
    alt: "Modern international city skyline at sunset",
    eyebrow: "Work & Mobility",
    title: "Global Career Pathways",
  },
  {
    src: "/i2 (4).jpg",
    alt: "Golden Gate Bridge overlooking coastal bay",
    eyebrow: "Student Visas",
    title: "International Study Support",
  },
  {
    src: "/i2 (1).jpg",
    alt: "Emerald desert oasis and canyon landscape",
    eyebrow: "Travel Packages",
    title: "Curated Journey Planning",
  },
  {
    src: "/i1 (3).jpg",
    alt: "Coastal skyline and architectural landmark",
    eyebrow: "Family & Visit",
    title: "Guided Visa Documentation",
  },
  {
    src: "/i2 (3).jpg",
    alt: "Alpine lake surrounded by mountain pines",
    eyebrow: "Consultation",
    title: "Trusted Immigration Guidance",
  },
];

const ROTATE_INTERVAL_MS = 2600;

export function HeroRotator() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || isPaused) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, ROTATE_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [isPaused, prefersReducedMotion]);

  const total = HERO_SLIDES.length;
  const activeSlide = HERO_SLIDES[activeIndex];

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex w-full flex-col items-center justify-center py-2 lg:py-3"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      {/* Wider 3D Perspective Stage */}
      <div
        className="relative mx-auto flex h-[300px] w-full max-w-[560px] items-center justify-center sm:h-[360px] lg:h-[400px] lg:max-w-[650px]"
        style={{ perspective: "1050px" }}
        aria-roledescription="carousel"
        aria-label="Global destinations showcase"
      >
        {/* Subtle Ambient Glow */}
        <div
          className="pointer-events-none absolute inset-x-10 top-6 bottom-6 rounded-full bg-[#0043A7]/10 blur-3xl"
          aria-hidden="true"
        />

        {HERO_SLIDES.map((slide, index) => {
          const rawOffset = (index - activeIndex + total) % total;
          // Normalize offset to [-3, -2, -1, 0, 1, 2, 3]
          const offset = rawOffset > total / 2 ? rawOffset - total : rawOffset;
          const absOffset = Math.abs(offset);

          const isFront = offset === 0;
          const isNear = absOffset === 1;
          const isMid = absOffset === 2;

          const targetTransform = isFront
            ? {
                x: "0%",
                y: -4,
                z: 120,
                scale: 1,
                rotateY: 0,
                rotateX: 1.5,
                rotateZ: 0,
                opacity: 1,
              }
            : isNear
            ? {
                x: offset > 0 ? "34%" : "-34%",
                y: 10,
                z: -60,
                scale: 0.84,
                rotateY: offset > 0 ? -24 : 24,
                rotateX: 0,
                rotateZ: offset > 0 ? 3 : -3,
                opacity: 0.92,
              }
            : isMid
            ? {
                x: offset > 0 ? "56%" : "-56%",
                y: 22,
                z: -165,
                scale: 0.7,
                rotateY: offset > 0 ? -34 : 34,
                rotateX: 0,
                rotateZ: offset > 0 ? 5 : -5,
                opacity: 0.55,
              }
            : {
                x: "0%",
                y: 28,
                z: -240,
                scale: 0.55,
                rotateY: 0,
                rotateX: 0,
                rotateZ: 0,
                opacity: 0,
              };

          const zIndex = isFront ? 40 : isNear ? 30 : isMid ? 20 : 10;

          return (
            <motion.button
              key={slide.src}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`${slide.title} (${index + 1} of ${total})`}
              aria-pressed={isFront}
              tabIndex={absOffset <= 2 ? 0 : -1}
              initial={false}
              animate={targetTransform}
              transition={
                prefersReducedMotion
                  ? { duration: 0.15 }
                  : {
                      duration: 0.65,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
              style={{
                zIndex,
                transformStyle: "preserve-3d",
                pointerEvents: absOffset <= 2 ? "auto" : "none",
              }}
              className={cn(
                "group absolute aspect-[4/4.3] w-[225px] overflow-hidden rounded-2xl border bg-white text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0043A7] focus-visible:ring-offset-2 sm:w-[285px] lg:w-[325px]",
                isFront
                  ? "border-white shadow-[0_32px_64px_-12px_rgba(0,43,112,0.34)] ring-2 ring-[#0043A7]/20 cursor-default"
                  : "border-white/80 shadow-[0_16px_36px_-10px_rgba(0,43,112,0.22)] cursor-pointer hover:opacity-100"
              )}
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                priority={index < 3}
                sizes="(max-width: 640px) 225px, (max-width: 1024px) 285px, 325px"
                className={cn(
                  "object-cover transition-transform duration-500",
                  isFront ? "scale-[1.02]" : "scale-100"
                )}
              />

              {/* Depth Shading */}
              <div
                className={cn(
                  "pointer-events-none absolute inset-0 transition-opacity duration-500",
                  isFront
                    ? "bg-gradient-to-t from-[#002B70]/75 via-[#002B70]/10 to-transparent opacity-100"
                    : isNear
                    ? "bg-[#002B70]/18 opacity-100"
                    : "bg-[#002B70]/35 opacity-100"
                )}
                aria-hidden="true"
              />

              {/* Animated Changing Caption on Front Card */}
              {isFront ? (
                <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 rounded-xl border border-white/20 bg-[#002B70]/75 px-3.5 py-2.5 text-white backdrop-blur-md">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={slide.src}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion ? undefined : { opacity: 0, y: -6 }
                      }
                      transition={{ duration: 0.28 }}
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-200">
                        {slide.eyebrow}
                      </p>
                      <p className="mt-0.5 text-sm font-bold leading-tight text-white">
                        {slide.title}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              ) : null}
            </motion.button>
          );
        })}
      </div>

      {/* Animated Changing Caption + Step Indicators */}
      <div className="mt-3 flex flex-col items-center gap-2.5">
        <div className="h-5 overflow-hidden text-center" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.p
              key={activeSlide.src}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="text-xs font-semibold tracking-wide text-[#0043A7]"
            >
              {activeSlide.eyebrow} &bull; {activeSlide.title}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-center gap-1.5">
          {HERO_SLIDES.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.src}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Select slide ${index + 1}: ${slide.title}`}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "h-2 rounded-full transition-all duration-300 cursor-pointer",
                  isActive
                    ? "w-7 bg-[#0043A7]"
                    : "w-2 bg-[#0043A7]/25 hover:bg-[#0043A7]/50"
                )}
              />
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
