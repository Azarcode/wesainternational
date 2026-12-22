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
  GraduationCap,
  PlaneLanding,
  PlaneTakeoff,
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
    id: "study-abroad-counseling",
    title: "Study Abroad Counseling",
    shortDesc:
      "Bespoke career & country guidance for undergraduate and postgraduate study pathways worldwide.",
    fullDescription:
      "Backed by 7+ years of expertise, our counselors evaluate your academic profile and career goals to recommend the right undergraduate or postgraduate courses across top global universities.",
    highlights: [
      "1-on-1 career & course counseling",
      "Bespoke UG & PG programme roadmap",
      "UK & India advisor guidance",
    ],
    image: "/service (2).jpg",
    imageAlt: "Study abroad counselor greeting a student at a consultation desk",
    accentColor: "#00B25A",
    hoverBgClass: "sm:hover:bg-[#0043A7] sm:hover:border-[#0043A7]",
    icon: Compass,
  },
  {
    id: "university-admissions",
    title: "University Admissions & IELTS",
    shortDesc:
      "University shortlisting, SOP & interview training, and IELTS guidance for smooth admissions.",
    fullDescription:
      "Gain admission to leading global universities with structured support across course shortlisting, Statement of Purpose (SOP) review, university interview coaching, and friendly IELTS preparation.",
    highlights: [
      "Curated university & course shortlisting",
      "SOP review & university interview training",
      "IELTS preparation in a friendly atmosphere",
    ],
    image: "/service (4).jpg",
    imageAlt: "International university graduates celebrating with graduation caps",
    accentColor: "#FF4438",
    hoverBgClass: "sm:hover:bg-[#0043A7] sm:hover:border-[#0043A7]",
    icon: GraduationCap,
  },
  {
    id: "student-visa-guidance",
    title: "Student Visa Guidance",
    shortDesc:
      "Complete student visa filing, financial document verification, and embassy interview prep.",
    fullDescription:
      "Navigate student visa rules with total clarity. From financial sponsor verification and Student Route, F-1, Study Permit, or Subclass 500 filings to mock embassy interviews, we handle every detail.",
    highlights: [
      "Thorough visa document & financial check",
      "Student Route, F-1 & Study Permit filing",
      "Mock visa interviews & compliance support",
    ],
    image: "/service (3).jpg",
    imageAlt: "Passports and international boarding passes ready for visa travel",
    accentColor: "#0284C7",
    hoverBgClass: "sm:hover:bg-[#0043A7] sm:hover:border-[#0043A7]",
    icon: ShieldCheck,
  },
  {
    id: "western-tourist-visitor-visas",
    title: "Western Countries Tourist / Visitor Visas",
    shortDesc:
      "Itinerary guidance, travel history/tie-proof checklist, and Schengen/UK/US/Canada/Australia visitor visa support.",
    fullDescription:
      "Planning a holiday, family visit, or international trip? We provide complete Western Countries Tourist & Visitor Visa support — from realistic itinerary guidance and strong travel history / home-tie proof checklists to Schengen, UK, US, Canada, and Australia filings.",
    highlights: [
      "Tailored itinerary guidance & cover letters",
      "Travel history & home-tie proof checklist",
      "Schengen, UK, US, Canada & Australia visitor visa support",
    ],
    image: "/service (6).jpg",
    imageAlt: "Visa advisor assisting a traveler with tourist and visitor visa documentation",
    accentColor: "#0043A7",
    hoverBgClass: "sm:hover:bg-[#0043A7] sm:hover:border-[#0043A7]",
    icon: PlaneTakeoff,
  },
  {
    id: "travel-pre-departure",
    title: "Travel & Pre-Departure",
    shortDesc:
      "Flight & hotel itinerary planning, travel insurance guidance, and pre-departure checklists.",
    fullDescription:
      "Travel abroad smoothly whether you are flying for tourism or higher studies. We assist with travel itinerary structuring, flight & hotel booking guidance, travel insurance, and pre-departure readiness.",
    highlights: [
      "Flight, hotel & travel itinerary planning",
      "Travel insurance & forex guidance",
      "Complete pre-departure document checklist",
    ],
    image: "/service (1).jpg",
    imageAlt: "Traveler with backpack and laptop at an international airport terminal",
    accentColor: "#F59E0B",
    hoverBgClass: "sm:hover:bg-[#0043A7] sm:hover:border-[#0043A7]",
    icon: BookOpenCheck,
  },
  {
    id: "post-arrival",
    title: "Post Arrival Assistance",
    shortDesc:
      "Airport pickup coordination, accommodation help, banking setup, and on-ground travel support.",
    fullDescription:
      "Our care continues once you land. We help international travelers and students settle comfortably with airport arrival guidance, accommodation support, local SIM/banking setup, and ongoing assistance.",
    highlights: [
      "Airport pickup & accommodation guidance",
      "Local bank account, SIM & transit setup",
      "Ongoing on-ground settlement support",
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
      className="scroll-mt-24 overflow-x-clip bg-white py-10 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
        {/* ================= MOBILE: 1-by-1 Scroll-Animated Cards ================= */}
        <div className="sm:hidden">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0043A7]">
              What We Do
            </p>
            <h2 className="mt-1.5 text-2xl font-bold uppercase tracking-tight text-[#0B1E4A]">
              Counseling &amp; Immigration Services
            </h2>
            <div className="mt-2.5 flex items-center gap-2" aria-hidden="true">
              <span className="h-[2.5px] w-9 rounded-full bg-[#0043A7]" />
              <span className="h-[2.5px] w-16 rounded-full bg-[#CBD5E1]" />
            </div>
          </Reveal>

          <div className="mt-6 flex flex-col gap-5">
            {SERVICES_LIST.map((service, idx) => {
              const Icon = service.icon;

              return (
                <motion.article
                  key={service.id}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 32, scale: 0.98 }
                  }
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: idx === 0 ? 0.05 : 0,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ borderTopColor: service.accentColor }}
                  className="overflow-hidden rounded-3xl border border-[#E2E8F0] border-t-4 bg-[#F8FAFC] shadow-[0_12px_30px_-14px_rgba(11,30,74,0.18)]"
                >
                  {/* Full-width Card Image */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200">
                    <Image
                      src={service.image}
                      alt={service.imageAlt}
                      fill
                      sizes="100vw"
                      className="object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1E4A]/65 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                    <span
                      style={{ backgroundColor: service.accentColor }}
                      className="absolute left-3.5 bottom-3.5 flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md"
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    {/* <span className="absolute right-3.5 top-3.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#0B1E4A] backdrop-blur-xs">
                      {String(idx + 1).padStart(2, "0")} /{" "}
                      {String(SERVICES_LIST.length).padStart(2, "0")}
                    </span> */}
                  </div>

                  {/* Card Content */}
                  <div className="p-5">
                    <h3 className="text-lg font-extrabold tracking-tight text-[#0B1E4A]">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {service.fullDescription}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-[#E2E8F0] pt-4">
                      {service.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-[13px] font-medium text-[#1E293B]"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#0043A7]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5">
                      <Link
                        href="#contact"
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0043A7] px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#003585]"
                      >
                        <span>Book Counseling</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        {/* ================= DESKTOP / LAPTOP: Unchanged Layout + Arrows ================= */}
        <div className="hidden items-stretch gap-7 sm:grid lg:grid-cols-12 lg:gap-7">
          {/* Left Column: 2x3 Detailed Grid on Desktop */}
          <div className="min-w-0 flex flex-col lg:col-span-7 xl:col-span-8">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0043A7]">
                What We Do
              </p>
              <h2 className="mt-1.5 text-2xl font-bold uppercase tracking-tight text-[#0B1E4A] sm:text-3xl">
                STUDY ABROAD, TOURIST VISAS &amp; TRAVEL SUPPORT
              </h2>
              <div className="mt-2.5 flex items-center gap-2" aria-hidden="true">
                <span className="h-[2.5px] w-9 rounded-full bg-[#0043A7]" />
                <span className="h-[2.5px] w-16 rounded-full bg-[#CBD5E1]" />
              </div>
            </Reveal>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex-1 sm:gap-4">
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
                      "group relative flex w-full flex-col items-start gap-2.5 rounded-2xl border border-[#E2E8F0] border-r-4 p-3 text-left transition-all duration-300 cursor-pointer sm:flex-row sm:items-center sm:gap-4 sm:p-4",
                      isHovered
                        ? "bg-[#0043A7] text-white shadow-lg sm:-translate-y-0.5"
                        : isSelected
                          ? "bg-[#EEF4FF] text-[#0B1E4A] shadow-sm"
                          : "bg-[#F8FAFC] text-[#0B1E4A]",
                      service.hoverBgClass
                    )}
                  >
                    {/* Thumbnail */}
                    <div className="relative h-14 w-full shrink-0 overflow-hidden rounded-xl border border-white/60 bg-slate-200 shadow-xs sm:h-20 sm:w-20">
                      <Image
                        src={service.image}
                        alt={service.imageAlt}
                        fill
                        sizes="(max-width: 640px) 45vw, 80px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span
                        className={cn(
                          "absolute right-1.5 bottom-1.5 flex h-6 w-6 items-center justify-center rounded-lg shadow-xs transition-colors",
                          isHovered
                            ? "bg-white text-[#0043A7]"
                            : "bg-[#0043A7]/90 text-white"
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    {/* Card Title + Desktop Short Description */}
                    <div className="min-w-0 flex-1">
                      <h3
                        className={cn(
                          "text-xs leading-snug font-extrabold uppercase tracking-wide transition-colors sm:text-[15px]",
                          isHovered ? "text-white" : "text-[#0B1E4A]"
                        )}
                      >
                        {service.title}
                      </h3>
                      <p
                        className={cn(
                          "mt-1 hidden line-clamp-2 text-[13px] leading-relaxed transition-colors sm:block",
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

          {/* Right Column: Service Details Card */}
          <div
            className="min-w-0 flex flex-col lg:col-span-5 xl:col-span-4"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setIsPanelPaused(true);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") setIsPanelPaused(false);
            }}
          >
            <Reveal delay={0.05}>
              <h3 className="text-xl font-bold uppercase tracking-tight text-[#0B1E4A] sm:text-3xl">
                Service Details
              </h3>
              <div
                className="mt-2 flex items-center gap-2"
                aria-hidden="true"
              >
                <span className="h-[2.5px] w-9 rounded-full bg-[#0043A7]" />
                <span className="h-[2.5px] w-16 rounded-full bg-[#CBD5E1]" />
              </div>
            </Reveal>

            <div
              className="relative mt-5 flex flex-1 flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-[#0043A7] via-[#003585] to-[#002B70] p-4 text-white shadow-[0_18px_40px_-12px_rgba(0,43,112,0.45)] touch-pan-y sm:mt-7 sm:p-6"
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
                      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/20 bg-[#002B70] sm:aspect-[16/10]">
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

                      <h4 className="mt-4 text-lg font-bold tracking-tight text-white sm:text-xl">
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

              {/* Horizontal Slide Dots + Laptop Prev/Next Arrows */}
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/15 pt-3.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous service"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/25 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <div className="flex items-center justify-center gap-1.5">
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

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next service"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/25 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
