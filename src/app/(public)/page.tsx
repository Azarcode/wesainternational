import type { Metadata } from "next";
import { AboutSection } from "@/components/public/about-section";
import { ContactSection } from "@/components/public/contact-section";
import { CoursesSection } from "@/components/public/courses-section";
import { CrossedMarquee } from "@/components/public/crossed-marquee";
import { DestinationsSection } from "@/components/public/destinations-section";
import { HeroSection } from "@/components/public/hero-section";
// import { PackagesSection } from "@/components/public/packages-section";
import { ServicesSection } from "@/components/public/services-section";

export const metadata: Metadata = {
  title: {
    absolute:
      "WESA International | Career Counseling, Study Abroad & Immigration Services",
  },
  description:
    "Shape your global career and migration path with WESA International. Study abroad career counseling, undergraduate & postgraduate admissions, IELTS & interview training, and visa services for the UK, USA, Canada, Australia, New Zealand, Ireland, and Europe.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <DestinationsSection />
      <ServicesSection />
      <CoursesSection />
      <CrossedMarquee />
      {/* <PackagesSection /> */}
      <AboutSection />
      <ContactSection />
    </>
  );
}
