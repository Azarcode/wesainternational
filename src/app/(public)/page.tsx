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
      "WESA International",
  },
  description:
    "Welcome to WESA International — backed by 7+ years of expertise in personalized Study Abroad guidance, university admissions, and reliable Tourist & Visit Visa services for the UK, USA, Canada, Australia, New Zealand, Ireland, and Europe.",
  keywords: [
    "WESA International",
    "Study Abroad Counseling",
    "Western Tourist Visas",
    "Schengen Visitor Visa",
    "UK USA Canada Australia Study Abroad",
    "Down Hill Malappuram Education Consultancy",
  ],
  openGraph: {
    title: "WESA International | Your Gateway to Study Abroad & Global Travel",
    description:
      "7+ years of expertise in Study Abroad counseling, university admissions, and Western Tourist & Visit Visa services.",
    type: "website",
    images: [
      {
        url: "/Education to Global Adventures.png",
        alt: "WESA International — Study Abroad & Global Travel",
      },
    ],
  },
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
