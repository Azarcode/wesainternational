import Link from "next/link";
import { cn } from "@/lib/utils";
import { Reveal } from "./motion-reveal";

const COURSE_STREAMS = [
  "Health and Medicine",
  "Hospitality and Tourism",
  "Engineering",
  "Accounting and Finance",
  "Business and Management",
  "Building and Architecture",
  "Media and Communication",
] as const;

export function CoursesSection() {
  return (
    <section
      id="courses"
      className="scroll-mt-24 border-t border-[#E2E8F0] bg-white py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0043A7]">
            Academic Pathways
          </p>
          <h2 className="mt-2 text-3xl font-extrabold uppercase tracking-tight text-[#0B1E4A] sm:text-4xl">
            Popular Course Streams
          </h2>
        </Reveal>

        {/* Zigzag Circles Layout */}
        <div className="relative mt-12 pb-8 lg:mt-14 lg:py-10">
          {/* Subtle Zigzag Connector Line on Desktop */}
          <svg
            viewBox="0 0 1200 180"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-1/2 hidden h-32 w-[calc(100%-4rem)] -translate-y-1/2 text-[#CBD5E1] lg:block"
          >
            <polyline
              points="70,40 250,140 430,40 600,140 770,40 950,140 1130,40"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray="7 7"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-2 justify-items-center gap-x-4 gap-y-6 sm:gap-x-6 lg:flex lg:flex-nowrap lg:items-center lg:justify-center lg:gap-3 xl:gap-4 2xl:gap-5">
            {COURSE_STREAMS.map((course, idx) => {
              const isEven = idx % 2 === 1;
              const isLast = idx === COURSE_STREAMS.length - 1;

              return (
                <Reveal
                  key={course}
                  delay={idx * 0.05}
                  className={cn(
                    isLast ? "col-span-2 lg:col-span-1" : undefined,
                    isEven
                      ? "translate-y-5 lg:translate-y-9"
                      : "translate-y-0 lg:-translate-y-9"
                  )}
                >
                  <Link
                    href="#contact"
                    className="group relative flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-br from-[#0043A7] to-[#002B70] p-4 text-center shadow-[0_14px_30px_-8px_rgba(0,67,167,0.45)] ring-4 ring-[#EEF4FF] transition-all duration-300 hover:scale-105 hover:from-[#002B70] hover:to-[#001D4D] hover:shadow-[0_20px_38px_-8px_rgba(0,43,112,0.55)] hover:ring-[#78DCF8]/50 sm:h-40 sm:w-40 lg:h-32 lg:w-32 xl:h-40 xl:w-40 2xl:h-44 2xl:w-44"
                  >
                    <span className="text-xs leading-snug font-extrabold uppercase tracking-wider text-white sm:text-sm lg:text-[11px] xl:text-xs 2xl:text-sm">
                      {course}
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
