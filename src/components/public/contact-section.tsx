import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { PublicEnquiryForm } from "@/components/enquiries/public-enquiry-form";
import { InstagramIcon } from "./instagram-icon";
import { Reveal } from "./motion-reveal";
import { WhatsAppIcon } from "./whatsapp-icon";

const INSTAGRAM_URL =
  "https://www.instagram.com/wesa_international_?jplx=MTlpdWJmb2RrZTdpMg%3D%3D&utm_source=qr";
const WHATSAPP_URL = "https://wa.me/919946335007";
const GOOGLE_MAPS_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3380.482091861699!2d76.06888367427503!3d11.049679054095728!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba64b000458ac59%3A0xf5f77f6f4fdd62b2!2sWesa%20International%20LLP!5e1!3m2!1sen!2sin!4v1796636601660!5m2!1sen!2sin";
const GOOGLE_MAPS_LINK =
  "https://www.google.com/maps/search/?api=1&query=Wesa+International+LLP";

export function ContactSection() {
  return (
    <section
      id="contact"
      className="scroll-mt-24 border-t border-[#E2E8F0] bg-[#F8FAFC]/50 py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0043A7]">
            Book Counseling
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.025em] text-[#0B1E4A] sm:text-4xl">
            Start Your Career &amp; Immigration Journey
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
            Have questions about UG/PG courses, UK &amp; global admissions,
            IELTS training, or student visas? Connect with our counselors today.
          </p>
        </Reveal>

        {/* Main Split: Direct Contact Brand Card + Enquiry Form */}
        <div className="mt-8 grid items-stretch gap-6 sm:mt-10 lg:grid-cols-12 lg:gap-7">
          <Reveal className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-3xl bg-gradient-to-br from-[#0043A7] via-[#003585] to-[#00225C] p-6 text-white shadow-[0_18px_42px_-12px_rgba(0,43,112,0.45)] sm:p-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-200">
                  Direct Assistance
                </p>
                <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
                  Connect With Our Team
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-blue-100">
                  Reach us directly by phone, WhatsApp, email, or Instagram for
                  personalized career counseling, university admissions, and
                  immigration support.
                </p>

                <div className="mt-6 space-y-3">
                  <a
                    href="tel:+919946135007"
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#0043A7] shadow-xs">
                        <Phone className="h-4.5 w-4.5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                          Office Phone
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-white">
                          9946135007
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-blue-200 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-xs">
                        <WhatsAppIcon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                          WhatsApp
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-white">
                          9946335007
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-blue-200 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href="mailto:junu@wesainternational.com"
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#0043A7] shadow-xs">
                        <Mail className="h-4.5 w-4.5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                          Email
                        </p>
                        <p className="mt-0.5 break-all text-sm font-bold text-white">
                          junu@wesainternational.com
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-blue-200 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#0043A7] shadow-xs">
                        <InstagramIcon className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                          Instagram
                        </p>
                        <p className="mt-0.5 truncate text-sm font-bold text-white">
                          @wesa_international_
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-blue-200 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>

              <div className="mt-6 border-t border-white/15 pt-4 text-xs font-medium text-blue-100">
                Consultants in India &amp; UK • Bespoke UG/PG, IELTS &amp; Visa
                Guidance
              </div>
            </div>
          </Reveal>

          {/* Right Column: Upgraded Public Enquiry Form */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <PublicEnquiryForm />
          </Reveal>
        </div>

        {/* Full-Width Office Location Map */}
        <Reveal delay={0.1} className="mt-7">
          <div className="overflow-hidden rounded-3xl border border-[#DCE5F2] bg-white shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <MapPin
                  className="h-4 w-4 shrink-0 text-[#0043A7]"
                  aria-hidden="true"
                />
                <span className="text-sm font-bold text-[#0B1E4A]">
                  Wesa International LLP
                </span>
              </div>
              <a
                href={GOOGLE_MAPS_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-[#EEF4FF] px-3 py-1 text-xs font-bold text-[#0043A7] transition-colors hover:bg-[#0043A7] hover:text-white"
              >
                <span>Open in Google Maps</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <div className="h-[260px] w-full sm:h-[320px]">
              <iframe
                src={GOOGLE_MAPS_EMBED_URL}
                title="Wesa International LLP Google Map"
                className="h-full w-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
