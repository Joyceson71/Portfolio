"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { GraduationCap, Shield, Terminal } from "lucide-react";
import { spiderAudio } from "@/lib/spider-audio";
import { useStore } from "@/lib/store";
import { EDUCATION, type EducationEntry } from "@/lib/constants";

function getIcon(type: EducationEntry["type"]) {
  if (type === "degree") return GraduationCap;
  if (type === "focus") return Shield;
  return Terminal;
}

export const CredentialsSection = memo(function CredentialsSection() {
  const sfxEnabled = useStore((s) => s.sfxEnabled);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {EDUCATION.map((entry, idx) => {
        const Icon = getIcon(entry.type);
        const isPrimary = entry.type === "degree";
        const accent = isPrimary
          ? "var(--skin-primary, #CC0000)"
          : "var(--skin-accent, #0047FF)";

        return (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: idx * 0.08 }}
            whileHover={{ y: -4 }}
            onMouseEnter={() => {
              if (sfxEnabled) spiderAudio.playBlip(750 + idx * 40, 0.03);
            }}
            className="web-panel p-6 rounded-sm flex flex-col justify-between hover:border-[var(--skin-primary,#CC0000)]/60 transition-all duration-300 relative group shadow-lg"
          >
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div
                  className="w-8 h-8 rounded flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{
                    background: isPrimary
                      ? "rgba(204,0,0,0.15)"
                      : "rgba(0,71,255,0.15)",
                    color: accent,
                  }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-white/60">
                  {entry.institution}
                </span>
              </div>

              <h3 className="text-base font-bold text-white mb-2 group-hover:text-[var(--skin-primary,#CC0000)] transition-colors leading-snug">
                {entry.title}
              </h3>

              <p className="text-white/65 text-xs leading-relaxed mb-5">
                {entry.description}
              </p>
            </div>

            <div className="pt-3 border-t border-white/[0.06] flex flex-wrap gap-1.5">
              {entry.topics.map((topic) => (
                <span
                  key={topic}
                  className="font-mono text-[10px] text-white/60 px-2 py-0.5 rounded bg-white/[0.03] border border-white/10"
                >
                  {topic}
                </span>
              ))}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
});
