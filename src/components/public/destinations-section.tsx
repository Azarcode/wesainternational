"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  GraduationCap,
  PlaneTakeoff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CountryFlag, STUDY_COUNTRIES } from "./country-flags";
import { Reveal } from "./motion-reveal";

// Precomputed coordinates (R = 45.5% around 50%, 50% for 7 equally spaced nodes)
// Avoids runtime Math.cos/sin floating-point drift between SSR and client hydration.
const ORBIT_POSITIONS: ReadonlyArray<{ left: string; top: string }> = [
  { left: "50%", top: "4.5%" },
  { left: "85.57%", top: "21.63%" },
  { left: "94.36%", top: "60.12%" },
  { left: "69.74%", top: "91%" },
  { left: "30.26%", top: "91%" },
  { left: "5.64%", top: "60.12%" },
  { left: "14.43%", top: "21.63%" },
];

export function DestinationsSection() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const activeCountry = STUDY_COUNTRIES[activeIndex];

  useEffect(() => {
    if (prefersReducedMotion || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STUDY_COUNTRIES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [isPaused, prefersReducedMotion]);

  function handlePrev() {
    setActiveIndex(
      (prev) => (prev - 1 + STUDY_COUNTRIES.length) % STUDY_COUNTRIES.length,
    );
  }

  function handleNext() {
    setActiveIndex((prev) => (prev + 1) % STUDY_COUNTRIES.length);
  }

  return (
    <section
      id="destinations"
      className="scroll-mt-24 overflow-hidden border-y border-[#E2E8F0] bg-gradient-to-b from-[#F8FAFC] via-white to-[#F8FAFC] py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
        <div
          className="orbit-stage grid items-center gap-10 lg:grid-cols-12 lg:gap-8"
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setIsPaused(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setIsPaused(false);
          }}
        >
          {/* Left Column: Clean Editorial Countries We Guide You To */}
          <Reveal className="lg:col-span-5 xl:col-span-6">
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#0043A7]/20 bg-[#EEF4FF] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#0043A7]">
                <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>STUDY ABROAD &amp; TOURIST VISA DESTINATIONS</span>
              </div>

              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#0B1E4A] sm:text-4xl lg:text-[2.85rem] lg:leading-[1.1]">
                Countries we{" "}
                <span className="text-[#0043A7]">guide you to</span>
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed font-medium text-[#1E3A5F] sm:text-base lg:mx-0">
                Your trusted global partner — delivering seamless{" "}
                <span className="font-bold text-[#0043A7]">
                  study abroad &amp; university admissions
                </span>{" "}
                alongside expert{" "}
                <span className="font-bold text-[#0B1E4A]">
                  tourist &amp; visitor visa approvals
                </span>{" "}
                across top international destinations.
              </p>

              {/* Dual Education & Travel Visa Showcase */}
              <div className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:mx-0">
                <div className="flex flex-col justify-between rounded-3xl border border-[#DCE5F2] bg-white p-5 shadow-[0_12px_30px_-14px_rgba(11,30,74,0.12)]">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EEF4FF] text-[#0043A7]">
                        <GraduationCap className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0043A7]">
                          Education
                        </p>
                        <h3 className="text-base font-extrabold text-[#0B1E4A]">
                          Study Abroad Options
                        </h3>
                      </div>
                    </div>

                    <ul className="mt-4 space-y-2 text-xs font-medium text-[#334155]">
                      <li className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0043A7]"
                          aria-hidden="true"
                        />
                        <span>UG &amp; PG university admissions</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0043A7]"
                          aria-hidden="true"
                        />
                        <span>Student Route, F-1 &amp; Study Permits</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0043A7]"
                          aria-hidden="true"
                        />
                        <span>Interview prep &amp; IELTS training</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-3xl border border-[#0043A7]/20 bg-gradient-to-br from-[#0043A7] to-[#002B70] p-5 text-white shadow-[0_14px_32px_-12px_rgba(0,67,167,0.4)]">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white">
                        <PlaneTakeoff className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-blue-200">
                          Travel &amp; Visit
                        </p>
                        <h3 className="text-base font-extrabold text-white">
                          Tourist / Visit Visas
                        </h3>
                      </div>
                    </div>

                    <ul className="mt-4 space-y-2 text-xs font-medium text-blue-50">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#78DCF8]" />
                        <span>Global Visa Assistance</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#78DCF8]" />
                        <span>Document Preparation</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#78DCF8]" />
                        <span>Complete Visa Support</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <Link
                  href="#contact"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#0043A7] to-[#1D4ED8] px-6 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:from-[#002B70] hover:to-[#0043A7] sm:text-sm"
                >
                  <span>Apply for Study or Tourist Visa</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Right Column: Auto-Rotating Global Circle Showcase */}
          <div
            className="relative flex items-center justify-center touch-pan-y lg:col-span-7 xl:col-span-6"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const diff = touchStartX.current - endX;
              if (Math.abs(diff) > 36) {
                if (diff > 0) handleNext();
                else handlePrev();
              }
              touchStartX.current = null;
            }}
          >
            {/* Ambient Soft Radial Halo */}
            <div
              className="pointer-events-none absolute top-1/2 left-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0043A7]/8 blur-3xl sm:h-[420px] sm:w-[420px]"
              aria-hidden="true"
            />

            {/* Orbital Stage Box */}
            <div className="relative h-[310px] w-[310px] sm:h-[440px] sm:w-[440px] lg:h-[480px] lg:w-[480px] xl:h-[530px] xl:w-[530px]">
              {/* Decorative Inner & Outer Static Rings */}
              <div
                className="pointer-events-none absolute inset-[4.5%] rounded-full border border-dashed border-[#0043A7]/25"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-[17%] rounded-full border border-[#0043A7]/12"
                aria-hidden="true"
              />

              {/* Slowly Rotating Outer Orbit Layer */}
              <div className="animate-orbit-slow absolute inset-0">
                {STUDY_COUNTRIES.map((country, idx) => {
                  const pos = ORBIT_POSITIONS[idx];
                  const isSelected = idx === activeIndex;

                  return (
                    <div
                      key={country.code}
                      style={{ left: pos.left, top: pos.top }}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                    >
                      {/* Counter-rotation keeps flags & names upright */}
                      <div className="animate-orbit-counter">
                        <button
                          type="button"
                          onPointerEnter={(e) => {
                            if (e.pointerType === "mouse") setActiveIndex(idx);
                          }}
                          onFocus={() => setActiveIndex(idx)}
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Select ${country.name}`}
                          aria-pressed={isSelected}
                          className={cn(
                            "group flex flex-col items-center gap-1 rounded-2xl p-1 transition-transform duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0043A7]",
                            isSelected ? "scale-110" : "hover:scale-105",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-11 w-11 items-center justify-center rounded-full bg-white p-1 shadow-md transition-all duration-300 sm:h-14 sm:w-14 lg:h-15 lg:w-15 xl:h-16 xl:w-16",
                              isSelected
                                ? "ring-3 ring-[#0043A7] shadow-[0_10px_24px_-4px_rgba(0,67,167,0.45)]"
                                : "ring-2 ring-[#E2E8F0] group-hover:ring-[#0043A7]/60",
                            )}
                          >
                            <CountryFlag
                              code={country.code}
                              className="h-full w-full rounded-full"
                            />
                          </span>

                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-bold tracking-tight whitespace-nowrap shadow-sm transition-colors sm:px-2.5 sm:text-xs",
                              isSelected
                                ? "bg-[#0043A7] text-white"
                                : "border border-[#E2E8F0] bg-white/95 text-[#0B1E4A] group-hover:border-[#0043A7]/40 group-hover:text-[#0043A7]",
                            )}
                          >
                            {country.name}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Center Glowing 3D-Inspired Globe Sphere */}
              <div className="pointer-events-auto absolute top-1/2 left-1/2 z-20 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#0043A7] via-[#0B2E7A] to-[#001B48] p-4 text-center text-white shadow-[0_24px_60px_-10px_rgba(0,67,167,0.55)] ring-8 ring-[#EEF4FF] sm:h-50 sm:w-50 lg:h-56 lg:w-56 xl:h-60 xl:w-60">
                {/* Subtle Globe Latitude/Longitude Wireframe */}
                <svg
                  viewBox="0 0 200 200"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
                  aria-hidden="true"
                >
                  <circle
                    cx="100"
                    cy="100"
                    r="88"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                  />
                  <ellipse
                    cx="100"
                    cy="100"
                    rx="45"
                    ry="88"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                  />
                  <ellipse
                    cx="100"
                    cy="100"
                    rx="88"
                    ry="32"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                  />
                  <line
                    x1="12"
                    y1="100"
                    x2="188"
                    y2="100"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                  />
                  <line
                    x1="100"
                    y1="12"
                    x2="100"
                    y2="188"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                  />
                </svg>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCountry.code}
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: 0, scale: 0.9 }
                    }
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 flex flex-col items-center"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white p-1 shadow-md sm:h-20 sm:w-20 lg:h-22 lg:w-22">
                      <CountryFlag
                        code={activeCountry.code}
                        className="h-full w-full rounded-full"
                      />
                    </div>

                    <h3 className="mt-2.5 text-xs font-extrabold tracking-tight text-white sm:mt-3.5 sm:text-base lg:text-lg">
                      {activeCountry.name}
                    </h3>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
