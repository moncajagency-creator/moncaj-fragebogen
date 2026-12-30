"use client";
import { motion } from "motion/react";

export function Fertig({ name }: { name?: string }) {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md text-center">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 14 }}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-violett/25 ring-1 ring-flieder/50">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#B8A8FF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3, duration: 0.6 }} />
          </svg>
        </motion.div>
        <h1 className="mt-10 text-3xl font-semibold tracking-tight">Vielen Dank{name ? `, ${name}` : ""}.</h1>
        <p className="mt-4 text-white/70">Deine Antworten sind eingegangen. Wir melden uns bei dir.</p>
        <p className="mt-10 text-sm text-flieder" aria-live="polite">
          Hab bitte ein bisschen Geduld
          {[0, 1, 2].map((i) => (
            <motion.span key={i} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}>.</motion.span>
          ))}
        </p>
      </div>
    </main>
  );
}
