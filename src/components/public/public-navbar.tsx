"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CountryFlag, STUDY_COUNTRIES } from "./country-flags";
import { WhatsAppIcon } from "./whatsapp-icon";

export const COURSE_FIELDS = [
  "Health and Medicine",
  "Hospitality and Tourism",
  "Engineering",
  "Accounting and Finance",
  "Business and Management",
  "Building and Architecture",
  "Media and Communication",
] as const;

const WHATSAPP_URL = "https://wa.me/919946335007";

export function PublicNavbar() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<
    "courses" | "countries" | null
  >(null);
  const [mobileCoursesOpen, setMobileCoursesOpen] = useState(false);
  const [mobileCountriesOpen, setMobileCountriesOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isHomePage) return;

    const sectionIds = [
      "home",
      "services",
      "destinations",
      "courses",
      "about",
      "contact",
    ];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [isHomePage]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function handleNavClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) {
    setMobileOpen(false);
    setOpenDropdown(null);
    if (!isHomePage) return;

    const target = document.getElementById(sectionId);
    if (target) {
      e.preventDefault();
      setActiveId(sectionId);
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
      window.history.replaceState(null, "", `#${sectionId}`);
    }
  }

  const navLinkClass = (isActive: boolean) =>
    cn(
      "group relative inline-flex items-center whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-bold tracking-tight transition-all duration-200",
      isActive
        ? "bg-[#EEF4FF] text-[#0043A7] shadow-2xs"
        : "text-[#0F172A] hover:-translate-y-0.5 hover:bg-[#0043A7] hover:text-white hover:shadow-sm"
    );

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 px-3 pt-3 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl rounded-full border border-[#E2E8F0] bg-white/95 px-3.5 py-2 shadow-[0_10px_34px_rgba(15,23,42,0.08)] backdrop-blur-md sm:px-5 sm:py-2.5">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Bigger Prominent WESA Logo + Generous Space Before Nav Links */}
          <div className="flex items-center gap-6 lg:gap-10">
            <Link
              href={isHomePage ? "#home" : "/#home"}
              onClick={(e) => handleNavClick(e, "home")}
              className="inline-flex shrink-0 items-center rounded-full bg-[#0043A7] px-4 py-2 shadow-sm transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0043A7] focus-visible:ring-offset-2 sm:px-5 sm:py-2"
              aria-label="WESA International Home"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="WESA International Logo"
                className="h-8 w-auto object-contain sm:h-9 lg:h-10"
              />
            </Link>

            <nav
              aria-label="Primary Navigation"
              className="hidden items-center gap-1.5 lg:flex"
            >
              <Link
                href={isHomePage ? "#home" : "/#home"}
                onClick={(e) => handleNavClick(e, "home")}
                className={navLinkClass(isHomePage && activeId === "home")}
              >
                Home
              </Link>

              {/* Courses Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setOpenDropdown("courses")}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenDropdown((prev) =>
                      prev === "courses" ? null : "courses"
                    )
                  }
                  aria-expanded={openDropdown === "courses"}
                  className={cn(
                    navLinkClass(
                      (isHomePage && activeId === "courses") ||
                        openDropdown === "courses"
                    ),
                    "gap-1 cursor-pointer"
                  )}
                >
                  <span>Courses</span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform duration-200",
                      openDropdown === "courses" && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {openDropdown === "courses" ? (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 z-50 pt-2"
                    >
                      <div className="w-64 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xl">
                        <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0043A7]">
                          Study Fields
                        </p>
                        {COURSE_FIELDS.map((course) => (
                          <Link
                            key={course}
                            href={isHomePage ? "#courses" : "/#courses"}
                            onClick={(e) => handleNavClick(e, "courses")}
                            className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-[#172033] transition-colors hover:bg-[#0043A7] hover:text-white"
                          >
                            <span>{course}</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 opacity-60"
                              aria-hidden="true"
                            />
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              {/* Countries Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setOpenDropdown("countries")}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenDropdown((prev) =>
                      prev === "countries" ? null : "countries"
                    )
                  }
                  aria-expanded={openDropdown === "countries"}
                  className={cn(
                    navLinkClass(
                      (isHomePage && activeId === "destinations") ||
                        openDropdown === "countries"
                    ),
                    "gap-1 cursor-pointer"
                  )}
                >
                  <span>Countries</span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform duration-200",
                      openDropdown === "countries" && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {openDropdown === "countries" ? (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 z-50 pt-2"
                    >
                      <div className="w-64 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xl">
                        <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0043A7]">
                          Study Destinations
                        </p>
                        {STUDY_COUNTRIES.map((country) => (
                          <Link
                            key={country.code}
                            href={isHomePage ? "#destinations" : "/#destinations"}
                            onClick={(e) => handleNavClick(e, "destinations")}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#172033] transition-colors hover:bg-[#0043A7] hover:text-white"
                          >
                            <CountryFlag
                              code={country.code}
                              className="h-5 w-5 shrink-0 rounded-full ring-1 ring-black/10"
                            />
                            <span className="flex-1 truncate">
                              {country.shortName}
                            </span>
                            <ArrowRight
                              className="h-3.5 w-3.5 opacity-60"
                              aria-hidden="true"
                            />
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              <Link
                href={isHomePage ? "#services" : "/#services"}
                onClick={(e) => handleNavClick(e, "services")}
                className={navLinkClass(isHomePage && activeId === "services")}
              >
                Services
              </Link>

              <Link
                href={isHomePage ? "#about" : "/#about"}
                onClick={(e) => handleNavClick(e, "about")}
                className={navLinkClass(isHomePage && activeId === "about")}
              >
                About
              </Link>

              <Link
                href={isHomePage ? "#contact" : "/#contact"}
                onClick={(e) => handleNavClick(e, "contact")}
                className={navLinkClass(isHomePage && activeId === "contact")}
              >
                Contact
              </Link>
            </nav>
          </div>

          {/* Right: Quick Contact & Counseling CTA */}
          <div className="hidden items-center gap-2 lg:flex">
            <a
              href="tel:+919946135007"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3 text-xs font-bold whitespace-nowrap text-[#172033] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0043A7] hover:bg-[#EEF4FF] hover:text-[#0043A7]"
              aria-label="Call 9946135007"
              title="Call 9946135007"
            >
              <Phone className="h-3.5 w-3.5 text-[#0043A7]" aria-hidden="true" />
              <span className="hidden xl:inline">9946135007</span>
            </a>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp (9946335007)"
              title="Chat on WhatsApp: 9946335007"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:bg-[#1EBE5D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]"
            >
              <WhatsAppIcon className="h-4 w-4" />
            </a>

            <Link
              href={isHomePage ? "#contact" : "/#contact"}
              onClick={(e) => handleNavClick(e, "contact")}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0043A7] px-4 text-xs font-bold whitespace-nowrap text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#002B70] hover:shadow-md"
            >
              <span>Free Counseling</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile / Tablet Actions (Phone, WhatsApp, Hamburger) */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <a
              href="tel:+919946135007"
              aria-label="Call 9946135007"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#172033] transition-colors hover:bg-slate-50"
            >
              <Phone className="h-4 w-4 text-[#0043A7]" aria-hidden="true" />
            </a>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xs transition-colors hover:bg-[#1EBE5D]"
            >
              <WhatsAppIcon className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#172033] transition-colors hover:bg-slate-50 cursor-pointer"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="public-mobile-nav"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            id="public-mobile-nav"
            aria-label="Mobile Navigation"
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="mx-auto mt-2 max-w-7xl overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white p-3 shadow-lg lg:hidden"
          >
            <div className="max-h-[75vh] space-y-1 overflow-y-auto">
              <Link
                href={isHomePage ? "#home" : "/#home"}
                onClick={(e) => handleNavClick(e, "home")}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors",
                  isHomePage && activeId === "home"
                    ? "bg-[#EEF4FF] text-[#0043A7]"
                    : "text-[#0F172A] hover:bg-slate-50"
                )}
              >
                <span>Home</span>
              </Link>

              {/* Mobile Courses Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileCoursesOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0F172A] transition-colors hover:bg-slate-50 cursor-pointer"
                >
                  <span>Courses</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform",
                      mobileCoursesOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>
                {mobileCoursesOpen ? (
                  <div className="mt-1 ml-3 space-y-0.5 border-l border-[#E2E8F0] pl-3">
                    {COURSE_FIELDS.map((course) => (
                      <Link
                        key={course}
                        href={isHomePage ? "#courses" : "/#courses"}
                        onClick={(e) => handleNavClick(e, "courses")}
                        className="block rounded-lg px-2.5 py-2 text-xs font-semibold text-[#475569] hover:bg-[#EEF4FF] hover:text-[#0043A7]"
                      >
                        {course}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Mobile Countries Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileCountriesOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0F172A] transition-colors hover:bg-slate-50 cursor-pointer"
                >
                  <span>Countries</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform",
                      mobileCountriesOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>
                {mobileCountriesOpen ? (
                  <div className="mt-1 ml-3 space-y-0.5 border-l border-[#E2E8F0] pl-3">
                    {STUDY_COUNTRIES.map((country) => (
                      <Link
                        key={country.code}
                        href={isHomePage ? "#destinations" : "/#destinations"}
                        onClick={(e) => handleNavClick(e, "destinations")}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#475569] hover:bg-[#EEF4FF] hover:text-[#0043A7]"
                      >
                        <CountryFlag
                          code={country.code}
                          className="h-4 w-4 shrink-0 rounded-full ring-1 ring-black/10"
                        />
                        <span>{country.shortName}</span>
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>

              <Link
                href={isHomePage ? "#services" : "/#services"}
                onClick={(e) => handleNavClick(e, "services")}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors",
                  isHomePage && activeId === "services"
                    ? "bg-[#EEF4FF] text-[#0043A7]"
                    : "text-[#0F172A] hover:bg-slate-50"
                )}
              >
                <span>Services</span>
              </Link>

              <Link
                href={isHomePage ? "#about" : "/#about"}
                onClick={(e) => handleNavClick(e, "about")}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors",
                  isHomePage && activeId === "about"
                    ? "bg-[#EEF4FF] text-[#0043A7]"
                    : "text-[#0F172A] hover:bg-slate-50"
                )}
              >
                <span>About</span>
              </Link>

              <Link
                href={isHomePage ? "#contact" : "/#contact"}
                onClick={(e) => handleNavClick(e, "contact")}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors",
                  isHomePage && activeId === "contact"
                    ? "bg-[#EEF4FF] text-[#0043A7]"
                    : "text-[#0F172A] hover:bg-slate-50"
                )}
              >
                <span>Contact</span>
              </Link>

              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[#E2E8F0] pt-3">
                <a
                  href="tel:+919946135007"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3 text-xs font-bold text-[#172033] transition-colors hover:bg-slate-50"
                >
                  <Phone
                    className="h-3.5 w-3.5 text-[#0043A7]"
                    aria-hidden="true"
                  />
                  <span>9946135007</span>
                </a>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#25D366] px-3 text-xs font-bold text-white transition-colors hover:bg-[#1EBE5D]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
