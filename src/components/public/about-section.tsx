import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  GraduationCap,
  Handshake,
  MessageSquareCheck,
  PlaneTakeoff,
} from "lucide-react";
import { Reveal } from "./motion-reveal";

const ABOUT_HIGHLIGHTS = [
  {
    title: "7 Years of Experience",
    description:
      "Proven industry expertise guiding students and travelers with clarity, accuracy, and care.",
    icon: Award,
  },
  {
    title: "Personalized Study Abroad",
    description:
      "Tailored overseas education guidance from course selection to university admissions.",
    icon: GraduationCap,
  },
  {
    title: "Western Tourist Visas",
    description:
      "Reliable tourist and visitor visa services built for top Western destinations.",
    icon: PlaneTakeoff,
  },
  {
    title: "Every Step Partnership",
    description:
      "Dedicated support standing beside you from initial counseling to visa approvals.",
    icon: Handshake,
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
          {/* Left Side: Welcome Copy & Highlight Pillars */}
          <Reveal className="space-y-6 lg:col-span-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#0043A7]/20 bg-[#EEF4FF] px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#0043A7]">
                <MessageSquareCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>About Us</span>
              </div>

              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#0B1E4A] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
                Your One-Stop Destination for{" "}
                <span className="text-[#0043A7]">
                  Global Travel &amp; Overseas Education
                </span>
              </h2>
            </div>

            <div className="space-y-3 text-sm leading-relaxed text-[#334155] sm:text-base">
              <p>
                <strong className="font-bold text-[#0B1E4A]">
                  Welcome to Wesa
                </strong>{" "}
                — your one-stop destination for global travel and overseas
                education. Backed by{" "}
                <span className="font-bold text-[#0043A7]">
                  7 years of industry experience
                </span>
                , we specialize in personalized{" "}
                <span className="font-bold text-[#0B1E4A]">
                  Study Abroad guidance
                </span>{" "}
                and reliable{" "}
                <span className="font-bold text-[#0043A7]">
                  Tourist Visa services
                </span>{" "}
                for Western countries.
              </p>
              <p>
                From university admissions to visa approvals, we stand with you
                as a dedicated partner at every step of your international
                journey.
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
                <span>Start Your Journey</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-bold text-[#0B1E4A]">
                <span className="h-2 w-2 rounded-full bg-[#00B25A]" />
                7+ Years Trusted Expertise
              </span>
            </div>
          </Reveal>

          {/* Right Side: Education to Global Adventures Visual */}
          <Reveal delay={0.1} className="lg:col-span-6">
            <div className="relative w-full">
              <div
                className="absolute -inset-2 rounded-[2.25rem] bg-gradient-to-tr from-[#EEF4FF] via-[#E0ECFF] to-[#F8FAFC] sm:-inset-3"
                aria-hidden="true"
              />

              <div className="relative overflow-hidden rounded-3xl border border-[#DCE5F2] bg-white shadow-xl">
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <Image
                    src="/Education to Global Adventures.png"
                    alt="Graduation cap and books connected to passport, suitcase, and airplane representing study abroad and global travel"
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>

                {/* Clean Caption Strip Below Artwork */}
                <div className="border-t border-white/15 bg-gradient-to-r from-[#0043A7] to-[#002B70] px-5 py-4 text-white">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-200">
                    7 Years of Industry Experience
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-white sm:text-base">
                    University Admissions &bull; Western Tourist Visas &bull;
                    Visa Approvals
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
