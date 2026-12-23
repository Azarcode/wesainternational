"use client";

import { motion, useReducedMotion } from "framer-motion";
import { WhatsAppIcon } from "./whatsapp-icon";

const WHATSAPP_URL = "https://wa.me/919946335007";

export function FloatingWhatsApp() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.7, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="fixed right-5 bottom-21 z-40 sm:right-6 sm:bottom-23"
    >
      <div className="group relative flex items-center">
        {/* Desktop Hover Tooltip */}
        <span className="pointer-events-none mr-3 hidden rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#172033] opacity-0 shadow-md transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:block sm:translate-x-2">
          Chat on WhatsApp
        </span>

        <div className="relative flex items-center justify-center">
          {/* Animated Pulse Ring */}
          {!prefersReducedMotion ? (
            <motion.span
              aria-hidden="true"
              animate={{ scale: [1, 1.38, 1], opacity: [0.45, 0, 0.45] }}
              transition={{
                duration: 2.3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]"
            />
          ) : null}

          <motion.a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with WESA International on WhatsApp"
            whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, -3, 0] }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                    y: {
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    },
                  }
            }
            className="relative flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_-4px_rgba(37,211,102,0.55)] ring-2 ring-white transition-colors hover:bg-[#1EBE5D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0043A7] focus-visible:ring-offset-2 sm:h-14 sm:w-14"
          >
            <WhatsAppIcon className="h-6 w-6 sm:h-7 sm:w-7" />
          </motion.a>
        </div>
      </div>
    </motion.div>
  );
}
