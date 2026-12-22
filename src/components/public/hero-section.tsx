"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100svh-4.75rem)] items-center overflow-hidden bg-white py-12 sm:block sm:min-h-0 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32"
    >
      {/* Clean Geometric Shapes Framing the White Canvas */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {/* Top-Left Yellow Pentagon */}
        <motion.svg
          viewBox="0 0 240 240"
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, scale: 0.92, rotate: -18 }
          }
          animate={{ opacity: 1, scale: 1, rotate: -14 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="absolute -top-16 -left-8 h-40 w-40 text-[#FFDF2B] sm:-top-16 sm:left-[5%] sm:h-56 sm:w-56 lg:-top-20 lg:left-[7%] lg:h-72 lg:w-72"
          fill="currentColor"
        >
          <polygon points="120,10 230,90 188,220 52,220 10,90" />
        </motion.svg>

        {/* Mid-Left Emerald Green Triangle */}
        <motion.svg
          viewBox="0 0 160 160"
          initial={prefersReducedMotion ? false : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.65,
            delay: 0.08,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute top-[45%] left-0 h-24 w-24 text-[#00B25A] sm:h-36 sm:w-36 lg:h-44 lg:w-44"
          fill="currentColor"
        >
          <polygon points="0,8 142,80 0,152" />
        </motion.svg>

        {/* Bottom-Left Coral Red Circle */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 0.7,
            delay: 0.12,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-[#FF4438] sm:-bottom-20 sm:left-[3%] sm:h-56 sm:w-56 lg:-bottom-24 lg:left-[4%] lg:h-68 lg:w-68"
        />

        {/* Top-Right Sky Blue Circle */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 0.7,
            delay: 0.06,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute -top-10 -right-14 h-44 w-44 rounded-full bg-[#78DCF8] sm:-top-8 sm:-right-12 sm:h-60 sm:w-60 lg:-top-10 lg:-right-12 lg:h-76 lg:w-76"
        />

        {/* Mid-Right Yellow Geometric Accent */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, rotate: 10 }}
          animate={{ opacity: 1, rotate: 22 }}
          transition={{
            duration: 0.65,
            delay: 0.14,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute top-[52%] -right-6 h-14 w-14 rounded-lg bg-[#FFDF2B] sm:-right-5 sm:h-20 sm:w-20 lg:h-24 lg:w-24"
        />
      </div>

      {/* Centered Hero Content */}
      <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-6">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center"
        >
          {/* <div className="inline-flex items-center gap-2 rounded-full border border-[#0043A7]/20 bg-[#EEF4FF] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#0043A7] shadow-2xs sm:text-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#0043A7]" aria-hidden="true" />
            <span>Career Counseling &amp; Global Immigration</span>
          </div> */}

          <h1 className="mt-5 text-[2.25rem] leading-[1.08] font-extrabold tracking-[-0.035em] text-[#0B1E4A] sm:text-5xl lg:text-[4rem] lg:leading-[1.05]">
            Your Gateway to{" "}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-[#0043A7] via-[#1D4ED8] to-[#0284C7] bg-clip-text text-transparent">
                Study Abroad &amp; Global Travel
              </span>
              <svg
                viewBox="0 0 320 14"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute -bottom-1 left-0 h-2.5 w-full text-[#FFDF2B] sm:-bottom-1.5 sm:h-3"
              >
                <path
                  d="M3 10C78 3 210 2 317 9"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </span>
          </h1>

          {/* Shorter sentence on mobile, full sentence on sm+ */}
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed font-medium text-[#1E3A5F] sm:text-base lg:text-[1.1rem]">
            <span className="sm:hidden">
              7+ years of expertise in{" "}
              <span className="font-bold text-[#0043A7]">
                study abroad counseling
              </span>
              ,{" "}
              <span className="font-bold text-[#0B1E4A]">
                university admissions
              </span>{" "}
              &amp;{" "}
              <span className="font-bold text-[#0043A7]">
                tourist visa services
              </span>
              .
            </span>
            <span className="hidden sm:inline">
              Backed by{" "}
              <span className="font-bold text-[#0043A7]">
                7+ years of expertise
              </span>
              , we offer seamless{" "}
              <span className="font-bold text-[#0B1E4A]">
                study abroad counseling
              </span>
              ,{" "}
              <span className="font-bold text-[#0043A7]">
                university admissions
              </span>
              , and{" "}
              <span className="font-bold text-[#0B1E4A]">
                tourist visa services
              </span>{" "}
              to top Western countries.
            </span>
          </p>

          {/* Dual Pill CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="#services"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0043A7] to-[#1D4ED8] px-7 text-sm font-bold text-white shadow-[0_10px_25px_-6px_rgba(0,67,167,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#002B70] hover:to-[#0043A7] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0043A7] focus-visible:ring-offset-2"
            >
              <span>Explore services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="#contact"
              className="inline-flex h-12 items-center justify-center rounded-full border-2 border-[#0B1E4A] bg-[#0B1E4A] px-7 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0043A7] hover:bg-white hover:text-[#0043A7] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0043A7] focus-visible:ring-offset-2"
            >
              Book free counseling
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
