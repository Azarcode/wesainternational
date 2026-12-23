import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { FloatingWhatsApp } from "@/components/public/floating-whatsapp";
import { PublicFooter } from "@/components/public/public-footer";
import { PublicNavbar } from "@/components/public/public-navbar";
import { WesaChatbot } from "@/components/public/wesa-chatbot";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${inter.variable} ${inter.className} public-theme flex min-h-screen flex-col overflow-x-hidden bg-white text-[#172033]`}
    >
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <PublicFooter />
      <FloatingWhatsApp />
      <WesaChatbot />
    </div>
  );
}
