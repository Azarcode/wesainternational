"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { toast } from "sonner";
import { InstagramIcon } from "./instagram-icon";
import { WhatsAppIcon } from "./whatsapp-icon";

const FOOTER_LINKS = [
  { label: "Home", href: "/#home" },
  { label: "Courses", href: "/#courses" },
  { label: "Countries", href: "/#destinations" },
  { label: "Services", href: "/#services" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
] as const;

const OFFICE_ADDRESS = "Town Square Building, 2nd Floor, Down Hill, Malappuram";
const GOOGLE_MAPS_DIRECTIONS_URL =
  "https://www.google.com/maps/search/?api=1&query=Wesa+International+LLP+Town+Square+Building+Down+Hill+Malappuram";
const INSTAGRAM_URL =
  "https://www.instagram.com/wesa_international_?jplx=MTlpdWJmb2RrZTdpMg%3D%3D&utm_source=qr";
const WHATSAPP_URL = "https://wa.me/919946335007";

export function PublicFooter() {
  const year = new Date().getFullYear();
  const [copied, setCopied] = useState(false);

  async function handleCopyAddress() {
    try {
      await navigator.clipboard.writeText(OFFICE_ADDRESS);
      setCopied(true);
      toast.success("Office address copied");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Unable to copy address");
    }
  }

  return (
    <footer className="bg-[#0043A7] text-white">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-8 md:grid-cols-12">
          {/* Brand */}
          <div className="space-y-4 rounded-2xl bg-white p-6 md:col-span-5">
            <Link href="/#home" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo3.jpg"
                alt="WESA International Logo"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-slate-600">
              WESA International offers 7+ years of experience in study abroad
              counseling, university admissions, and tourist/visitor visa
              assistance across the UK, USA, Canada, Australia, New Zealand,
              Ireland, and Europe.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#EEF4FF] px-3.5 py-1.5 text-xs font-bold text-[#0043A7]">
              <span>Study Abroad, Tourist Visas &amp; Global Travel</span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-200">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-blue-100 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact & Full Office Address */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-200">
              Contact &amp; Office Address
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href="tel:+919946135007"
                  className="inline-flex items-center gap-2.5 text-blue-100 transition-colors hover:text-white"
                >
                  <Phone
                    className="h-4 w-4 shrink-0 text-white"
                    aria-hidden="true"
                  />
                  <span>+91 9946135007</span>
                </a>
              </li>
              <li>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-blue-100 transition-colors hover:text-white"
                >
                  <WhatsAppIcon
                    className="h-4 w-4 shrink-0 text-white"
                    aria-hidden="true"
                  />
                  <span>WhatsApp: +91 9946335007</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:connect@wesainternational.com"
                  className="inline-flex items-center gap-2.5 break-all text-blue-100 transition-colors hover:text-white"
                >
                  <Mail
                    className="h-4 w-4 shrink-0 text-white"
                    aria-hidden="true"
                  />
                  <span>connect@wesainternational.com</span>
                </a>
              </li>
              <li>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-blue-100 transition-colors hover:text-white"
                >
                  <InstagramIcon
                    className="h-4 w-4 shrink-0 text-white"
                    aria-hidden="true"
                  />
                  <span>@wesa_international_</span>
                </a>
              </li>
            </ul>

            {/* Full Address + Get Directions / Copy Address */}
            <div className="mt-4 rounded-2xl border border-white/15 bg-white/10 p-3.5">
              <div className="flex items-start gap-2.5 text-sm text-blue-50">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-white"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed font-medium sm:text-sm">
                  {OFFICE_ADDRESS}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={GOOGLE_MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-[#0043A7] shadow-xs transition-colors hover:bg-[#EEF4FF]"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Get Directions</span>
                </a>

                <button
                  type="button"
                  onClick={() => void handleCopyAddress()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white/20 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-[#78DCF8]"
                        aria-hidden="true"
                      />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Address</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 bg-[#002B70]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-blue-100 sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; {year} WESA International. All rights reserved.</p>
          <p>
            7+ Years Experience &bull; Study Abroad &amp; Western Tourist Visas
          </p>
        </div>
      </div>
    </footer>
  );
}
