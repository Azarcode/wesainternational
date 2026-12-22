"use client";

import { useState } from "react";
import { Check, Copy, Navigation } from "lucide-react";
import { toast } from "sonner";

const OFFICE_ADDRESS = "Town Square Building, 2nd Floor, Down Hill, Malappuram";
const GOOGLE_MAPS_DIRECTIONS_URL =
  "https://www.google.com/maps/search/?api=1&query=Wesa+International+LLP+Town+Square+Building+Down+Hill+Malappuram";

export function MapAddressActions() {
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
    <div className="flex flex-wrap items-center gap-2.5">
      <a
        href={GOOGLE_MAPS_DIRECTIONS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0043A7] to-[#1D4ED8] px-4 text-xs font-bold text-white shadow-[0_8px_18px_-6px_rgba(0,67,167,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#002B70] hover:to-[#0043A7] hover:shadow-md"
      >
        <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Get Directions</span>
      </a>

      <button
        type="button"
        onClick={() => void handleCopyAddress()}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#0043A7]/30 bg-white px-4 text-xs font-bold text-[#0043A7] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0043A7] hover:bg-[#EEF4FF] cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#00B25A]" aria-hidden="true" />
            <span>Address Copied!</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy Address</span>
          </>
        )}
      </button>
    </div>
  );
}
