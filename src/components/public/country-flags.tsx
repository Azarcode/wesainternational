import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export type CountryCode = "UK" | "USA" | "CA" | "AU" | "NZ" | "IE" | "EU";

export interface StudyCountryInfo {
  code: CountryCode;
  shortName: string;
  name: string;
  themeLabel: string;
  regionTag: string;
  accentHex: string;
  badgeBg: string;
  badgeText: string;
  summary: string;
  studyOptions: string;
  touristVisa: string;
  highlights: readonly [string, string];
}

export const STUDY_COUNTRIES: readonly StudyCountryInfo[] = [
  {
    code: "UK",
    shortName: "UK",
    name: "United Kingdom",
    themeLabel: "Study Route & Visitor Visas",
    regionTag: "Study Abroad & Tourist Visas",
    accentHex: "#0043A7",
    badgeBg: "bg-[#EEF4FF]",
    badgeText: "text-[#0043A7]",
    summary:
      "Seamless guidance for UK undergraduate & postgraduate admissions, Student Route visas, and Standard Visitor / Tourist visa applications.",
    studyOptions: "UG/PG Admissions & UK Student Route",
    touristVisa: "Standard Tourist & Visitor Visa Support",
    highlights: ["Admissions & Student Route", "Tourist/Visitor Visa Support"],
  },
  {
    code: "USA",
    shortName: "USA",
    name: "United States",
    themeLabel: "F-1 Study & B-1/B-2 Tourist Visas",
    regionTag: "Study Abroad & Tourist Visas",
    accentHex: "#FF4438",
    badgeBg: "bg-red-50",
    badgeText: "text-[#D92D20]",
    summary:
      "End-to-end support for US university admissions, F-1 student visa interviews, and B-1/B-2 tourist & family visit visa filings.",
    studyOptions: "University Admissions & F-1 Student Visa",
    touristVisa: "B-1/B-2 Tourist & Visit Visa Support",
    highlights: ["Admissions & F-1 Visa", "Tourist/Visitor Visa Support"],
  },
  {
    code: "CA",
    shortName: "Canada",
    name: "Canada",
    themeLabel: "Study Permits & Visitor Visas",
    regionTag: "Study Abroad & Tourist Visas",
    accentHex: "#E11D48",
    badgeBg: "bg-rose-50",
    badgeText: "text-rose-700",
    summary:
      "Tailored college and university admissions with co-op pathways alongside Canada Study Permit and Visitor / Tourist Visa filing.",
    studyOptions: "Co-op Admissions & Study Permit",
    touristVisa: "Canada Tourist & Visitor Visa Support",
    highlights: ["Admissions & Study Permit", "Tourist/Visitor Visa Support"],
  },
  {
    code: "AU",
    shortName: "Australia",
    name: "Australia",
    themeLabel: "Subclass 500 & 600 Tourist Visas",
    regionTag: "Study Abroad & Tourist Visas",
    accentHex: "#0284C7",
    badgeBg: "bg-sky-50",
    badgeText: "text-sky-700",
    summary:
      "Course counseling, Subclass 500 student visas, and Subclass 600 tourist, holiday, and family visit visa support across Australia.",
    studyOptions: "Degree Admissions & Subclass 500 Visa",
    touristVisa: "Subclass 600 Tourist & Visitor Visa",
    highlights: ["Admissions & Subclass 500", "Tourist/Visitor Visa Support"],
  },
  {
    code: "NZ",
    shortName: "New Zealand",
    name: "New Zealand",
    themeLabel: "Student & Visitor Visa Pathways",
    regionTag: "Study Abroad & Tourist Visas",
    accentHex: "#0F766E",
    badgeBg: "bg-teal-50",
    badgeText: "text-teal-700",
    summary:
      "Personalized admissions for New Zealand universities and institutes, plus complete Student Visa and Tourist / Visitor Visa documentation.",
    studyOptions: "University Admissions & Student Visa",
    touristVisa: "New Zealand Tourist & Visitor Visa",
    highlights: ["Admissions & Student Visa", "Tourist/Visitor Visa Support"],
  },
  {
    code: "IE",
    shortName: "Ireland",
    name: "Ireland",
    themeLabel: "Irish Study & Visit Visas",
    regionTag: "Study Abroad & Tourist Visas",
    accentHex: "#00A859",
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-700",
    summary:
      "Direct university shortlisting in Ireland's tech & business hubs along with Irish Study Visa and short-stay Tourist / Visit Visa support.",
    studyOptions: "University Admissions & Irish Study Visa",
    touristVisa: "Short-Stay Tourist & Visit Visa",
    highlights: ["Admissions & Study Visa", "Tourist/Visitor Visa Support"],
  },
  {
    code: "EU",
    shortName: "European Countries",
    name: "European Countries",
    themeLabel: "EU Study & Schengen Tourist Visas",
    regionTag: "Study Abroad & Schengen Visas",
    accentHex: "#1D4ED8",
    badgeBg: "bg-indigo-50",
    badgeText: "text-indigo-700",
    summary:
      "Study abroad admissions across Germany, France, Netherlands & EU universities, plus complete Schengen Tourist & Visit Visa assistance.",
    studyOptions: "EU Admissions & Student Visa",
    touristVisa: "Schengen Tourist & Visit Visa Support",
    highlights: ["EU Admissions & Student Visa", "Schengen Tourist/Visit Visa"],
  },
] as const;

export function CountryFlag({
  code,
  className = "h-6 w-6",
}: {
  code: CountryCode;
  className?: string;
} & Omit<SVGProps<SVGSVGElement>, "children">) {
  const svgClasses = cn("overflow-hidden rounded-full", className);

  switch (code) {
    case "UK":
      return (
        <svg viewBox="0 0 60 60" className={svgClasses} aria-hidden="true">
          <rect width="60" height="60" fill="#012169" />
          <path d="M0,0 L60,60 M60,0 L0,60" stroke="#FFFFFF" strokeWidth="11" />
          <path d="M0,0 L60,60 M60,0 L0,60" stroke="#C8102E" strokeWidth="6" />
          <path d="M30,0 V60 M0,30 H60" stroke="#FFFFFF" strokeWidth="14" />
          <path d="M30,0 V60 M0,30 H60" stroke="#C8102E" strokeWidth="8" />
        </svg>
      );
    case "USA":
      return (
        <svg viewBox="0 0 60 60" className={svgClasses} aria-hidden="true">
          <rect width="60" height="60" fill="#FFFFFF" />
          <rect y="0" width="60" height="6" fill="#B22234" />
          <rect y="12" width="60" height="6" fill="#B22234" />
          <rect y="24" width="60" height="6" fill="#B22234" />
          <rect y="36" width="60" height="6" fill="#B22234" />
          <rect y="48" width="60" height="6" fill="#B22234" />
          <rect width="30" height="30" fill="#3C3B6E" />
          <circle cx="8" cy="8" r="1.8" fill="#FFFFFF" />
          <circle cx="16" cy="8" r="1.8" fill="#FFFFFF" />
          <circle cx="24" cy="8" r="1.8" fill="#FFFFFF" />
          <circle cx="12" cy="15" r="1.8" fill="#FFFFFF" />
          <circle cx="20" cy="15" r="1.8" fill="#FFFFFF" />
          <circle cx="8" cy="22" r="1.8" fill="#FFFFFF" />
          <circle cx="16" cy="22" r="1.8" fill="#FFFFFF" />
          <circle cx="24" cy="22" r="1.8" fill="#FFFFFF" />
        </svg>
      );
    case "CA":
      return (
        <svg viewBox="0 0 60 60" className={svgClasses} aria-hidden="true">
          <rect width="60" height="60" fill="#FFFFFF" />
          <rect width="15" height="60" fill="#D80621" />
          <rect x="45" width="15" height="60" fill="#D80621" />
          <path
            d="M30 14 L32.5 22 L38 20 L35.5 26 L41 28 L38.5 31 L40 34 L33.5 33.5 L34.5 39 L31 39 L31 46 H29 V39 L25.5 39 L26.5 33.5 L20 34 L21.5 31 L19 28 L24.5 26 L22 20 L27.5 22 Z"
            fill="#D80621"
          />
        </svg>
      );
    case "AU":
      return (
        <svg viewBox="0 0 60 60" className={svgClasses} aria-hidden="true">
          <rect width="60" height="60" fill="#00008B" />
          <rect width="30" height="30" fill="#012169" />
          <path d="M0,0 L30,30 M30,0 L0,30" stroke="#FFFFFF" strokeWidth="5" />
          <path d="M0,0 L30,30 M30,0 L0,30" stroke="#C8102E" strokeWidth="2.5" />
          <path d="M15,0 V30 M0,15 H30" stroke="#FFFFFF" strokeWidth="7" />
          <path d="M15,0 V30 M0,15 H30" stroke="#C8102E" strokeWidth="4" />
          <circle cx="15" cy="43" r="4" fill="#FFFFFF" />
          <circle cx="44" cy="18" r="2.4" fill="#FFFFFF" />
          <circle cx="50" cy="28" r="2.4" fill="#FFFFFF" />
          <circle cx="43" cy="36" r="2.4" fill="#FFFFFF" />
          <circle cx="46" cy="46" r="2.6" fill="#FFFFFF" />
          <circle cx="37" cy="28" r="2" fill="#FFFFFF" />
        </svg>
      );
    case "NZ":
      return (
        <svg viewBox="0 0 60 60" className={svgClasses} aria-hidden="true">
          <rect width="60" height="60" fill="#00247D" />
          <rect width="30" height="30" fill="#012169" />
          <path d="M0,0 L30,30 M30,0 L0,30" stroke="#FFFFFF" strokeWidth="5" />
          <path d="M0,0 L30,30 M30,0 L0,30" stroke="#C8102E" strokeWidth="2.5" />
          <path d="M15,0 V30 M0,15 H30" stroke="#FFFFFF" strokeWidth="7" />
          <path d="M15,0 V30 M0,15 H30" stroke="#C8102E" strokeWidth="4" />
          <circle cx="44" cy="17" r="3" fill="#FFFFFF" />
          <circle cx="44" cy="17" r="1.8" fill="#CC142B" />
          <circle cx="51" cy="27" r="2.8" fill="#FFFFFF" />
          <circle cx="51" cy="27" r="1.6" fill="#CC142B" />
          <circle cx="38" cy="28" r="2.8" fill="#FFFFFF" />
          <circle cx="38" cy="28" r="1.6" fill="#CC142B" />
          <circle cx="44" cy="44" r="3.2" fill="#FFFFFF" />
          <circle cx="44" cy="44" r="2" fill="#CC142B" />
        </svg>
      );
    case "IE":
      return (
        <svg viewBox="0 0 60 60" className={svgClasses} aria-hidden="true">
          <rect width="20" height="60" x="0" fill="#169B62" />
          <rect width="20" height="60" x="20" fill="#FFFFFF" />
          <rect width="20" height="60" x="40" fill="#FF883E" />
        </svg>
      );
    case "EU":
      return (
        <svg viewBox="0 0 60 60" className={svgClasses} aria-hidden="true">
          <rect width="60" height="60" fill="#003399" />
          {[
            [48, 30],
            [45.59, 39],
            [39, 45.59],
            [30, 48],
            [21, 45.59],
            [14.41, 39],
            [12, 30],
            [14.41, 21],
            [21, 14.41],
            [30, 12],
            [39, 14.41],
            [45.59, 21],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="2.2" fill="#FFCC00" />
          ))}
        </svg>
      );
  }
}
