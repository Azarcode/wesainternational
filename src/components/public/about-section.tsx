import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Globe2,
  GraduationCap,
  MapPin,
  MessageSquareCheck,
} from "lucide-react";
import { Reveal } from "./motion-reveal";

const ABOUT_HIGHLIGHTS = [
  {
    title: "UG & PG Courses Worldwide",
    description:
      "We organise undergraduate and postgraduate courses at leading universities across the world.",
    icon: GraduationCap,
  },
  {
    title: "Dedicated Consultants in UK",
    description:
      "On-ground consultants in the UK ready to advise directly on education and career options.",
    icon: MapPin,
  },
  {
    title: "Bespoke Programme Guidance",
    description:
      "Personalized educational programme matching tailored to your academic strengths and goals.",
    icon: Globe2,
  },
  {
    title: "Interview & IELTS Training",
    description:
      "Targeted university interview coaching and friendly, confidence-building IELTS preparation.",
    icon: BookOpen,
  },
] as const;

export function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-24 border-t border-[#E2E8F0] bg-gradient-to-b from-white via-[#F8FAFC]/60 to-white py-14 sm:py-16 lg:py-22"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Side: Rich Editorial Content & 2x2 Feature Cards */}
          <Reveal className="space-y-6 lg:col-span-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#0043A7]/20 bg-[#EEF4FF] px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#0043A7]">
                <MessageSquareCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>About Us</span>
              </div>

              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#0B1E4A] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
                A Leading Abroad Education Consultancy{" "}
                <span className="text-[#0043A7]">in India &amp; the UK</span>
              </h2>
            </div>

            <div className="space-y-3 text-sm leading-relaxed text-[#334155] sm:text-base">
              <p>
                <strong className="font-bold text-[#0B1E4A]">
                  WESA International
                </strong>{" "}
                is a leading abroad education consultancy in India. We organise
                undergraduate and postgraduate courses across the world, helping
                students match their ambitions with accredited global
                universities.
              </p>
              <p>
                We also have dedicated consultants in the UK who advise directly
                on international education and long-term career options. Our
                team provides bespoke educational programme guidance, university
                interview training, and IELTS training in a supportive, friendly
                atmosphere.
              </p>
            </div>

            {/* 2x2 Feature Grid */}
            <div className="grid grid-cols-1 gap-3.5 pt-1 sm:grid-cols-2">
              {ABOUT_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0043A7]/40 hover:shadow-md"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#0043A7] transition-colors duration-200 group-hover:bg-[#0043A7] group-hover:text-white">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="text-sm font-extrabold text-[#0B1E4A]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#475569] sm:text-[13px]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="#contact"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#0043A7] to-[#1D4ED8] px-7 text-sm font-bold text-white shadow-[0_10px_24px_-6px_rgba(0,67,167,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#002B70] hover:to-[#0043A7] hover:shadow-lg"
              >
                <span>Speak with our counselors</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-bold text-[#0B1E4A]">
                <span className="h-2 w-2 rounded-full bg-[#00B25A]" />
                Friendly IELTS &amp; Interview Prep
              </span>
            </div>
          </Reveal>

          {/* Right Side: Layered Editorial Visual Composition */}
          <Reveal delay={0.1} className="lg:col-span-6">
            <div className="relative w-full pb-6 sm:pb-8">
              <div
                className="absolute -inset-2 rounded-[2.25rem] bg-gradient-to-tr from-[#EEF4FF] via-[#E0ECFF] to-[#F8FAFC] sm:-inset-3"
                aria-hidden="true"
              />

              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white bg-white shadow-xl">
                <Image
                  src="/service (4).jpg"
                  alt="International university graduates celebrating global academic success"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#001D4D]/75 via-[#002B70]/15 to-transparent"
                  aria-hidden="true"
                />

                {/* Bottom Overlay Banner */}
                <div className="absolute right-4 bottom-4 left-4 rounded-2xl border border-white/25 bg-[#0043A7]/90 p-4 text-white backdrop-blur-md sm:right-5 sm:bottom-5 sm:left-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-200">
                        India &amp; UK Advisory Network
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-white sm:text-base">
                        UG &amp; PG Courses • Bespoke Guidance • IELTS &amp;
                        Interview Training
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Secondary Consultation Inset Card (sm+) */}
              <div className="absolute -top-4 right-4 hidden w-48 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-xl sm:block lg:right-6">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src="/service (2).jpg"
                    alt="Friendly one-on-one study abroad consultation"
                    fill
                    sizes="192px"
                    className="object-cover"
                  />
                </div>
                <div className="bg-[#0B1E4A] px-3 py-2 text-center">
                  <p className="text-[11px] font-bold tracking-wide text-white">
                    Friendly Atmosphere
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
