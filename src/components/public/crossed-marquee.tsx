"use client";

import { Compass, Globe, GraduationCap, ShieldCheck } from "lucide-react";

const MARQUEE_ITEMS = [
  { label: "Study Abroad Counseling", emphasized: true, icon: Compass },
  { label: "University Admissions", emphasized: false, icon: GraduationCap },
  { label: "Tourist & Visit Visas", emphasized: true, icon: ShieldCheck },
  { label: "Global Travel Assistance", emphasized: false, icon: Globe },
] as const;

function MarqueeTrack({ reverse = false }: { reverse?: boolean }) {
  return (
    <div
      className={
        reverse
          ? "flex w-max shrink-0 items-center animate-marquee-reverse"
          : "flex w-max shrink-0 items-center animate-marquee"
      }
    >
      {[0, 1, 2].map((repeatIndex) => (
        <div
          key={repeatIndex}
          className="flex shrink-0 items-center gap-7 pr-7 sm:gap-9 sm:pr-9"
        >
          {MARQUEE_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={`${repeatIndex}-${idx}`}
                className="flex shrink-0 items-center gap-3.5 sm:gap-4"
              >
                <span
                  className={
                    item.emphasized
                      ? "text-sm font-bold tracking-wide whitespace-nowrap text-white antialiased sm:text-base"
                      : "text-sm font-medium tracking-wide whitespace-nowrap text-blue-100 antialiased sm:text-base"
                  }
                >
                  {item.label}
                </span>
                <Icon
                  className="h-4 w-4 shrink-0 text-white/85 sm:h-5 sm:w-5"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function CrossedMarquee() {
  return (
    <div
      className="relative w-full overflow-hidden bg-white py-5 sm:py-7"
      aria-hidden="true"
    >
      <div className="relative flex h-24 items-center justify-center sm:h-28">
        {/* Back Ribbon */}
        <div className="absolute -inset-x-10 flex h-11 rotate-[2deg] items-center overflow-hidden bg-[#002B70] shadow-md sm:h-12 sm:rotate-[1.8deg]">
          <MarqueeTrack reverse />
        </div>

        {/* Front Ribbon */}
        <div className="relative z-10 -mx-10 flex h-11 w-[calc(100%+5rem)] -rotate-[2deg] items-center overflow-hidden border-y border-white/20 bg-[#0043A7] shadow-lg sm:h-12 sm:-rotate-[1.8deg]">
          <MarqueeTrack />
        </div>
      </div>
    </div>
  );
}
