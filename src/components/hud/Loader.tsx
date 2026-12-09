"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Non-blocking intro calibration overlay ──────────────────────
// Briefly animates on initial load and guarantees fast, automatic dismissal
// (never blocks content indefinitely, and skips on prefers-reduced-motion).
export function Loader() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setDone(true), reduced ? 0 : 650);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="fixed inset-0 z-[10000] bg-[#050309] flex flex-col items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            className="mb-4"
            aria-hidden="true"
          >
            <circle cx="32" cy="30" r="18" fill="none" stroke="var(--skin-primary, #7C3AED)" strokeWidth="1.5" opacity="0.7" />
            <circle cx="32" cy="30" r="10" fill="none" stroke="var(--skin-accent, #A855F7)" strokeWidth="1.2" opacity="0.5" />
            <circle cx="32" cy="30" r="3.5" fill="#D8D4E8" />
          </svg>

          <p className="font-mono text-xs text-[var(--skin-primary,#7C3AED)] uppercase tracking-[0.25em]">
            GHOST // INITIALIZING…
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
