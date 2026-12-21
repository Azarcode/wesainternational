"use client";

import Link from "next/link";
import { CountryFlag, STUDY_COUNTRIES } from "./country-flags";

export function CountryMarquee() {
  return (
    <section
      aria-label="Study and Immigration Destinations"
      className="relative overflow-hidden border-y border-[#E2E8F0] bg-[#F8FAFC]/80 py-4 sm:py-5"
    >
      {/* Subtle Left & Right Edge Fades */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-white to-transparent sm:w-10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-white to-transparent sm:w-10"
        aria-hidden="true"
      />

      <div className="group flex w-full overflow-hidden">
        <div className="flex w-max shrink-0 items-center animate-country-marquee">
          {[0, 1].map((copyIndex) => (
            <div
              key={copyIndex}
              aria-hidden={copyIndex === 1 ? "true" : undefined}
              className="flex shrink-0 items-center gap-3.5 pr-3.5 sm:gap-4 sm:pr-4"
            >
              {STUDY_COUNTRIES.map((country) => (
                <Link
                  key={`${copyIndex}-${country.code}`}
                  href="#destinations"
                  tabIndex={copyIndex === 1 ? -1 : undefined}
                  className="flex shrink-0 items-center gap-3 rounded-full border border-[#E2E8F0] bg-white px-4 py-2 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0043A7]/40 hover:bg-[#EEF4FF] hover:shadow-md"
                >
                  <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 p-0.5 ring-1 ring-black/10">
                    <CountryFlag
                      code={country.code}
                      className="h-8 w-8 rounded-full"
                    />
                  </div>

                  <span className="pr-1 text-sm font-bold tracking-tight whitespace-nowrap text-[#0B1E4A]">
                    {country.name}
                  </span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
