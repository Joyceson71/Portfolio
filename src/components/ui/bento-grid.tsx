"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import {
  Shield,
  GraduationCap,
  Terminal,
  Cpu,
  BriefcaseBusiness,
  Code2,
} from "lucide-react";
import { spiderAudio } from "@/lib/spider-audio";
import { useStore } from "@/lib/store";
import { PROFILE } from "@/lib/constants";

export const BentoGrid = memo(function BentoGrid() {
  const sfxEnabled = useStore((s) => s.sfxEnabled);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {/* ── CARD 1: Core Focus & Bio (Col span 2) ── */}
      <motion.div
        whileHover={{ y: -4 }}
        onMouseEnter={() => {
          if (sfxEnabled) spiderAudio.playBlip(620, 0.04);
        }}
        className="md:col-span-2 card-shimmer p-6 md:p-8 rounded-sm bg-[#0c0c18] border transition-all duration-300 relative overflow-hidden group shadow-lg"
        style={{ borderColor: "var(--skin-primary, #CC0000)40" }}
      >
        <div
          className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl pointer-events-none transition-all duration-500 opacity-20 group-hover:opacity-35"
          style={{ background: "var(--skin-primary, #CC0000)" }}
        />

        <div className="flex items-center gap-2 mb-4">
          <Shield
            className="w-4 h-4"
            style={{ color: "var(--skin-primary, #CC0000)" }}
          />
          <span
            className="font-mono text-[10px] uppercase tracking-widest font-semibold"
            style={{ color: "var(--skin-primary, #CC0000)" }}
          >
            Engineering Direction
          </span>
        </div>

        <h3 className="text-xl md:text-2xl font-bold text-white mb-3 tracking-tight">
          {PROFILE.careerDirection}
        </h3>

        <p className="text-white/70 text-sm leading-relaxed mb-6 max-w-xl">
          {PROFILE.bio}
        </p>

        <div className="flex flex-wrap gap-2 pt-4 border-t border-white/[0.06]">
          {PROFILE.interests.map((interest) => (
            <span
              key={interest}
              className="font-mono text-[10px] px-2.5 py-1 rounded bg-white/[0.04] border border-white/10 text-white/75"
            >
              {interest}
            </span>
          ))}
        </div>
      </motion.div>

      {/* ── CARD 2: Education ── */}
      <motion.div
        whileHover={{ y: -4 }}
        onMouseEnter={() => {
          if (sfxEnabled) spiderAudio.playBlip(780, 0.04);
        }}
        className="card-shimmer p-6 rounded-sm bg-[#0c0c18] border border-white/[0.08] hover:border-[var(--skin-accent,#0047FF)]/60 transition-all duration-300 relative flex flex-col justify-between group shadow-lg"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <GraduationCap
              className="w-4 h-4"
              style={{ color: "var(--skin-accent, #0047FF)" }}
            />
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/60">
              Education
            </span>
          </div>
        </div>

        <div className="my-auto py-2">
          <h4 className="text-white font-bold text-base mb-1.5 group-hover:text-[var(--skin-accent,#0047FF)] transition-colors">
            {PROFILE.education}
          </h4>
          <p className="font-mono text-xs text-white/60">{PROFILE.college}</p>
        </div>

        <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
          <span className="font-mono text-[11px] text-white/50">Focus</span>
          <span className="font-mono text-[11px] text-white/80 font-semibold">
            ECE &amp; Systems
          </span>
        </div>
      </motion.div>

      {/* ── CARD 3: 3D & Interactive Web ── */}
      <motion.div
        whileHover={{ y: -4 }}
        onMouseEnter={() => {
          if (sfxEnabled) spiderAudio.playBlip(840, 0.04);
        }}
        className="card-shimmer p-6 rounded-sm bg-[#0c0c18] border border-white/[0.08] hover:border-[var(--skin-primary,#CC0000)]/60 transition-all duration-300 relative flex flex-col justify-between group shadow-lg"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Code2
              className="w-4 h-4"
              style={{ color: "var(--skin-primary, #CC0000)" }}
            />
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/60">
              Full-Stack &amp; 3D
            </span>
          </div>
          <span
            className="font-mono text-[9px] px-1.5 py-0.5 rounded border"
            style={{
              color: "var(--skin-primary, #CC0000)",
              borderColor: "var(--skin-primary, #CC0000)40",
            }}
          >
            Next.js + R3F
          </span>
        </div>

        <div className="my-auto py-2">
          <h4 className="text-white font-semibold text-sm mb-1.5 group-hover:text-[var(--skin-primary,#CC0000)] transition-colors">
            Practical Web &amp; Spatial UI
          </h4>
          <p className="text-white/60 text-xs leading-relaxed">
            Building TypeScript full-stack apps with Next.js, Supabase, and interactive Three.js interfaces.
          </p>
        </div>

        <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-white/60">
          <span>Repos</span>
          <span className="text-white/85">Kings LMS · SmartBiz · Quiz</span>
        </div>
      </motion.div>

      {/* ── CARD 4: Linux Systems & Security (Col span 2) ── */}
      <motion.div
        whileHover={{ y: -4 }}
        onMouseEnter={() => {
          if (sfxEnabled) spiderAudio.playBlip(550, 0.04);
        }}
        className="md:col-span-2 card-shimmer p-6 rounded-sm bg-[#0c0c18] border border-white/[0.08] hover:border-[var(--skin-primary,#CC0000)]/50 transition-all duration-300 relative overflow-hidden shadow-lg flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Terminal
                className="w-4 h-4"
                style={{ color: "var(--skin-primary, #CC0000)" }}
              />
              <span className="font-mono text-[10px] uppercase tracking-wider text-white/60">
                Linux Systems &amp; Web Security
              </span>
            </div>
            <span className="font-mono text-[10px] text-white/50">
              Arch · Kali · Hyprland
            </span>
          </div>

          <p className="text-white/70 text-xs md:text-sm leading-relaxed mb-4">
            Maintaining GhostOS (an experimental Arch-based Hyprland distribution), J-RICE Kali Linux dotfiles, and practicing web security and ethical hacking fundamentals.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/60 font-mono pt-3 border-t border-white/[0.06]">
          <span>GhostOS · J-RICE · web_plus_security</span>
          <span className="text-white/85 font-semibold">Systems &amp; AppSec</span>
        </div>
      </motion.div>

      {/* ── CARD 5: Local AI & Availability (Col span 2) ── */}
      <motion.div
        whileHover={{ y: -4 }}
        onMouseEnter={() => {
          if (sfxEnabled) spiderAudio.playBlip(900, 0.04);
        }}
        className="md:col-span-2 card-shimmer p-6 rounded-sm bg-gradient-to-br from-emerald-950/35 via-[#0c0c18] to-[#0c0c18] border border-emerald-500/25 hover:border-emerald-400/50 transition-all duration-300 relative overflow-hidden group shadow-lg flex flex-col justify-between"
      >
        <div>
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex items-center gap-3">
              <BriefcaseBusiness className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-400 block">
                  Availability
                </span>
                <h4 className="text-white font-bold text-sm">
                  Open to Opportunities
                </h4>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30">
              <Cpu className="w-3 h-3 text-emerald-400" />
              <span className="font-mono text-[10px] text-emerald-400 font-bold uppercase">
                Local AI &amp; Web
              </span>
            </div>
          </div>

          <p className="text-white/75 text-xs md:text-sm leading-relaxed mb-4">
            {PROFILE.availability}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] font-mono text-[11px] text-white/60">
          <span>GitHub: @{PROFILE.githubHandle}</span>
          <span className="text-emerald-400">{PROFILE.email}</span>
        </div>
      </motion.div>
    </div>
  );
});
