import Link from "next/link";
import { ArrowRight, MessageSquareQuote } from "lucide-react";
import { Reveal } from "./motion-reveal";

const STUDENT_JOURNEY_CARDS = [
  {
    category: "UK & Ireland Applicants",
    label: "University Admissions & Visa Counseling",
    note: "Verified student feedback covering course shortlisting, offer letters, and UK/Ireland visa support is published here with student consent.",
  },
  {
    category: "USA & Canada Applicants",
    label: "Career Counseling & Study Permits",
    note: "Verified student stories covering SOP preparation, university selection, and F-1 or Canada study permit interviews appear here as reviews arrive.",
  },
  {
    category: "Australia, NZ & Europe",
    label: "Global Higher Education Pathways",
    note: "Verified student testimonials on admissions, financial documentation, and pre-departure counseling are added here upon approval.",
  },
] as const;

export function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      className="scroll-mt-24 border-t border-[#E2E8F0] bg-white py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0043A7]">
            Student Stories
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-4xl">
            What Our Students Say
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            Every academic journey matters. Discover how students work with
            WESA International to plan their global education and career.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STUDENT_JOURNEY_CARDS.map((card, idx) => (
            <Reveal key={card.category} delay={idx * 0.06} className="h-full">
              <article className="group flex h-full flex-col justify-between rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0043A7]/30 hover:shadow-md">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EEF4FF] text-[#0043A7] transition-colors duration-200 group-hover:bg-[#0043A7] group-hover:text-white">
                    <MessageSquareQuote className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#475569]">
                    {card.note}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E2E8F0] pt-4">
                  <p className="text-sm font-bold text-[#111827]">
                    {card.category}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#0043A7]">
                    {card.label}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.12} className="mt-8 text-center">
          <Link
            href="#contact"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0043A7] transition-colors hover:text-[#002B70]"
          >
            <span>
              Counselled with WESA International? Share your student story
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
