import Link from "next/link";
import { Mail, Phone } from "lucide-react";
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

const INSTAGRAM_URL =
  "https://www.instagram.com/wesa_international_?jplx=MTlpdWJmb2RrZTdpMg%3D%3D&utm_source=qr";
const WHATSAPP_URL = "https://wa.me/919946335007";

export function PublicFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0043A7] text-white">
      <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid gap-8 md:grid-cols-12">
          {/* Brand */}
          <div className="space-y-4 md:col-span-5">
            <Link href="/#home" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="WESA International Logo"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-blue-100">
              WESA International provides combined study abroad career
              counseling, university admissions, and visa &amp; immigration
              services across the UK, USA, Canada, Australia, New Zealand,
              Ireland, and Europe.
            </p>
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

          {/* Direct Contact */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-200">
              Contact Information
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href="tel:+919946135007"
                  className="inline-flex items-center gap-2.5 text-blue-100 transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
                  <span>9946135007</span>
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
                  <span>WhatsApp: 9946335007</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:junu@wesainternational.com"
                  className="inline-flex items-center gap-2.5 break-all text-blue-100 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
                  <span>junu@wesainternational.com</span>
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
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 bg-[#002B70]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-blue-100 sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; {year} WESA International. All rights reserved.</p>
          <p>Career Counseling, University Admissions &amp; Global Immigration</p>
        </div>
      </div>
    </footer>
  );
}
