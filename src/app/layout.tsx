import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "WESA International | Study Abroad & Western Tourist Visas",
    template: "%s | WESA International",
  },
  description:
    "Welcome to WESA International — your one-stop destination for global travel and overseas education. Backed by 7+ years of experience in personalized Study Abroad guidance and Western Tourist & Visit Visa services.",
  keywords: [
    "WESA International",
    "Study Abroad Consultancy Malappuram",
    "Western Tourist Visa Services",
    "UK Student Visa",
    "USA F-1 and Tourist Visa",
    "Canada Study Permit and Visitor Visa",
    "Schengen Tourist Visa",
    "Australia Study and Visitor Visa",
    "Overseas Education Counseling",
  ],
  openGraph: {
    title: "WESA International | Study Abroad & Western Tourist Visas",
    description:
      "7+ years of industry experience in personalized Study Abroad guidance, university admissions, and reliable Western Tourist Visa services.",
    type: "website",
    images: [
      {
        url: "/Education to Global Adventures.png",
        alt: "WESA International — Education to Global Adventures",
      },
    ],
  },
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-[#111827]">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
