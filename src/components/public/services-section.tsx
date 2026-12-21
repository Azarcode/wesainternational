"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  GraduationCap,
  PlaneLanding,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./motion-reveal";

interface ServiceItem {
  id: string;
  title: string;
  shortDesc: string;
  fullDescription: string;
  highlights: readonly [string, string, string];
  image: string;
  imageAlt: string;
  accentColor: string;
  hoverBgClass: string;
  icon: typeof Compass;
}

const SERVICES_LIST: readonly ServiceItem[] = [
  {
    id: "career-counseling",
    title: "Career & Country Counseling",
    shortDesc:
      "One-on-one profile evaluation matching your strengths with the right study & career destination.",
    fullDescription:
      "Our counselors evaluate your academic background, career ambitions, and budget to map out the strongest international study and migration pathway across the UK, USA, Canada, Australia, New Zealand, Ireland, and Europe.",
    highlights: [
      "1-on-1 career & eligibility assessment",
      "Country comparison & post-study prospects",
      "Clear intake & timeline roadmap",
    ],
    image: "/service (2).jpg",
    imageAlt: "Career counselor greeting a student at a consultation desk",
    accentColor: "#00B25A",
    hoverBgClass: "sm:hover:bg-[#0043A7] sm:hover:border-[#0043A7]",
    icon: Compass,
  },
  {
    id: "university-admissions",
    title: "University Admissions",
    shortDesc:
      "Tailored shortlisting of accredited universities and career-oriented degree programs worldwide.",
    fullDescription:
      "Gain admission to top-ranked universities and colleges aligned with high-demand global industries. We handle course selection, entry requirement checks, and end-to-end application submissions.",
    highlights: [
      "Curated university & course shortlisting",
      "Direct application tracking & follow-up",
      "Conditional & unconditional offer support",
    ],
    image: "/service (4).jpg",
    imageAlt: "International university graduates celebrating with graduation caps",
    accentColor: "#FF4438",
    hoverBgClass: "sm:hover:bg-[#0043A7] sm:hover:border-[#0043A7]",
    icon: GraduationCap,
  },
  {
    id: "visa-immigration",
    title: "Visa & Immigration",
    shortDesc:
      "Complete student visa filing, immigration documentation checks, and compliance support.",
    fullDescription:
      "Navigate complex visa regulations with zero guesswork. From financial documentation verification and visa portal filing to compliance checks and post-study immigration advice, we support every stage.",
    highlights: [
      "Thorough visa document & fund review",
      "Student visa & study permit filing",
      "Mock visa interviews & compliance checks",
    ],
    image: "/service (3).jpg",
    imageAlt: "Passports and international boarding passes ready for visa travel",
    accentColor: "#0284C7",
    hoverBgClass: "sm:hover:bg-[#0043A7] sm:hover:border-[#0043A7]",
    icon: ShieldCheck,
  },
  {
    id: "sop-interview",
    title: "SOP & Interview Prep",
    shortDesc:
      "Compelling Statements of Purpose, LOR structuring, and personalized interview coaching.",
    fullDescription:
      "Stand out to admissions committees and visa officers alike. Our specialists help refine your Statement of Purpose (SOP), academic CV, Letters of Recommendation, and interview confidence.",
    highlights: [
      "Structured SOP & personal statement review",
      "Academic CV & LOR formatting guidance",
      "University & embassy mock interviews",
    ],
    image: "/service (6).jpg",
    imageAlt: "Advisor conducting a personalized interview and counseling session",
    accentColor: "#0043A7",
    hoverBgClass: "sm:hover:bg-[#0043A7] sm:hover:border-[#0043A7]",
    icon: FileText,
  },
  {
    id: "pre-departure",
    title: "Pre-Departure Support",
    shortDesc:
      "Practical travel readiness, document checklists, and pre-departure orientation briefings.",
    fullDescription:
      "Before you board your flight, our team ensures every essential document, travel checklist, currency tip, and campus orientation step is ready so you depart with complete peace of mind.",
    highlights: [
      "Travel & document readiness checklist",
      "Flight, insurance & packing guidance",
      "Pre-departure orientation briefings",
    ],
    image: "/service (1).jpg",
    imageAlt: "Student traveler with backpack and laptop at an international terminal",
    accentColor: "#F59E0B",
    hoverBgClass: "sm:hover:bg-[#0043A7] sm:hover:border-[#0043A7]",
    icon: BookOpenCheck,
  },
  {
    id: "post-arrival",
    title: "Post Arrival Assistance",
    shortDesc:
      "Airport pickup coordination, accommodation help, banking setup, and local settlement support.",
    fullDescription:
      "Our support continues after you land. We help you settle smoothly into your new country with airport reception guidance, student housing support, local SIM/banking setup, and university onboarding.",
    highlights: [
      "Airport pickup & accommodation guidance",
      "Local bank account, SIM & transit setup",
      "Ongoing settlement & campus check-in",
    ],
    image: "/post.jpg",
    imageAlt: "International arrivals walking together inside a modern airport terminal",
    accentColor: "#7C3AED",
    hoverBgClass: "sm:hover:bg-[#0043A7] sm:hover:border-[#0043A7]",
    icon: PlaneLanding,
  },
] as const;

const AUTO_SLIDE_MS = 3800;

export function ServicesSection() {
  const prefersReducedMotion = useReducedMotion();
  const [autoIndex, setAutoIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isPanelPaused, setIsPanelPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const activeIndex = hoveredIndex !== null ? hoveredIndex : autoIndex;
  const activeService = SERVICES_LIST[activeIndex];

  useEffect(() => {
    if (prefersReducedMotion || hoveredIndex !== null || isPanelPaused) return;

    const timer = setInterval(() => {
      setAutoIndex((prev) => (prev + 1) % SERVICES_LIST.length);
    }, AUTO_SLIDE_MS);

    return () => clearInterval(timer);
  }, [hoveredIndex, isPanelPaused, prefersReducedMotion]);

  function handlePrev() {
    setHoveredIndex(null);
    setAutoIndex(
      (prev) => (prev - 1 + SERVICES_LIST.length) % SERVICES_LIST.length
    );
  }

  function handleNext() {
    setHoveredIndex(null);
    setAutoIndex((prev) => (prev + 1) % SERVICES_LIST.length);
  }

  return (
    <section
      id="services"
      className="scroll-mt-24 bg-white py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-7">
          {/* Left Column (8 cols): Mobile Horizontal Scroll + Desktop 2x3 Service Cards Grid */}
          <div className="flex flex-col lg:col-span-7 xl:col-span-8">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0043A7]">
                What We Do
              </p>
              <h2 className="mt-1.5 text-2xl font-bold uppercase tracking-tight text-[#0B1E4A] sm:text-3xl">
                Counseling &amp; Immigration Services
              </h2>
              <div className="mt-2.5 flex items-center gap-2" aria-hidden="true">
                <span className="h-[2.5px] w-9 rounded-full bg-[#0043A7]" />
                <span className="h-[2.5px] w-16 rounded-full bg-[#CBD5E1]" />
              </div>
            </Reveal>

            <div className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:mt-7 sm:grid sm:flex-1 sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0">
              {SERVICES_LIST.map((service, idx) => {
                const Icon = service.icon;
                const isSelected = activeIndex === idx;
                const isHovered = hoveredIndex === idx;

                return (
                  <button
                    key={service.id}
                    type="button"
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setHoveredIndex(idx);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === "mouse") setHoveredIndex(null);
                    }}
                    onFocus={() => setHoveredIndex(idx)}
                    onBlur={() => setHoveredIndex(null)}
                    onClick={() => {
                      setHoveredIndex(null);
                      setAutoIndex(idx);
                    }}
                    style={{
                      borderRightColor:
                        isHovered ? "#002B70" : service.accentColor,
                    }}
                    className={cn(
                      "group relative flex w-[82vw] max-w-[320px] shrink-0 snap-center items-center gap-4 rounded-2xl border border-[#E2E8F0] border-r-4 p-4 text-left transition-all duration-300 cursor-pointer sm:w-full sm:max-w-none",
                      isHovered
                        ? "bg-[#0043A7] text-white shadow-lg sm:-translate-y-0.5"
                        : isSelected
                          ? "bg-[#EEF4FF] text-[#0B1E4A] shadow-sm"
                          : "bg-[#F8FAFC] text-[#0B1E4A]",
                      service.hoverBgClass
                    )}
                  >
                    {/* Left Thumbnail from public/service (X).jpg / post.jpg */}
                    <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-xl border border-white/60 bg-slate-200 shadow-xs sm:h-20 sm:w-20">
                      <Image
                        src={service.image}
                        alt={service.imageAlt}
                        fill
                        sizes="80px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span
                        className={cn(
                          "absolute right-1 bottom-1 flex h-6 w-6 items-center justify-center rounded-lg shadow-xs transition-colors",
                          isHovered
                            ? "bg-white text-[#0043A7]"
                            : "bg-[#0043A7]/90 text-white"
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    {/* Card Title + Short Description */}
                    <div className="min-w-0 flex-1">
                      <h3
                        className={cn(
                          "text-sm font-extrabold uppercase tracking-wide transition-colors sm:text-[15px]",
                          isHovered ? "text-white" : "text-[#0B1E4A]"
                        )}
                      >
                        {service.title}
                      </h3>
                      <p
                        className={cn(
                          "mt-1 line-clamp-2 text-xs leading-relaxed transition-colors sm:text-[13px]",
                          isHovered ? "text-blue-100" : "text-[#475569]"
                        )}
                      >
                        {service.shortDesc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column (4/5 cols): Interactive / Auto-Horizontal Animated Service Details */}
          <div
            className="flex flex-col lg:col-span-5 xl:col-span-4"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setIsPanelPaused(true);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") setIsPanelPaused(false);
            }}
          >
            <Reveal delay={0.05} className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0043A7]">
                  Service Overview
                </p>
                <h3 className="mt-1.5 text-2xl font-bold uppercase tracking-tight text-[#0B1E4A] sm:text-3xl">
                  Service Details
                </h3>
                <div
                  className="mt-2.5 flex items-center gap-2"
                  aria-hidden="true"
                >
                  <span className="h-[2.5px] w-9 rounded-full bg-[#0043A7]" />
                  <span className="h-[2.5px] w-16 rounded-full bg-[#CBD5E1]" />
                </div>
              </div>

              {/* Manual Prev/Next Stepper Buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous service"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE5F2] bg-white text-[#0B1E4A] shadow-2xs transition-colors hover:border-[#0043A7] hover:bg-[#0043A7] hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next service"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE5F2] bg-white text-[#0B1E4A] shadow-2xs transition-colors hover:border-[#0043A7] hover:bg-[#0043A7] hover:text-white cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </Reveal>

            <div
              className="relative mt-6 flex flex-1 flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-[#0043A7] via-[#003585] to-[#002B70] p-5 text-white shadow-[0_18px_40px_-12px_rgba(0,43,112,0.45)] touch-pan-y sm:mt-7 sm:p-6"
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
              <div className="relative flex-1 overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeService.id}
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, x: 40 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      prefersReducedMotion ? undefined : { opacity: 0, x: -40 }
                    }
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    className="flex h-full flex-col justify-between"
                  >
                    <div>
                      {/* Spotlight Photo */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/20 bg-[#002B70]">
                        <Image
                          src={activeService.image}
                          alt={activeService.imageAlt}
                          fill
                          sizes="(max-width: 1024px) 100vw, 35vw"
                          className="object-cover"
                        />
                        <div
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#002B70]/75 via-transparent to-transparent"
                          aria-hidden="true"
                        />
                      </div>

                      <h4 className="mt-4 text-xl font-bold tracking-tight text-white">
                        {activeService.title}
                      </h4>

                      <p className="mt-2 text-sm leading-relaxed text-blue-100">
                        {activeService.fullDescription}
                      </p>

                      <ul className="mt-4 space-y-2">
                        {activeService.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs font-medium text-blue-50 sm:text-[13px]"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#78DCF8]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 pt-2">
                      <Link
                        href="#contact"
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[#0043A7] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EEF4FF]"
                      >
                        <span>Book Counseling</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Horizontal Slide Dots */}
              <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-white/15 pt-3.5">
                {SERVICES_LIST.map((service, idx) => {
                  const isDotActive = activeIndex === idx;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => {
                        setHoveredIndex(null);
                        setAutoIndex(idx);
                      }}
                      aria-label={`View ${service.title}`}
                      className={cn(
                        "h-2 rounded-full transition-all duration-300 cursor-pointer",
                        isDotActive
                          ? "w-7 bg-white"
                          : "w-2 bg-white/35 hover:bg-white/70"
                      )}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
