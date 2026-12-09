"use client";

import { memo } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Code2,
  Cpu,
  Database,
  Flame,
  Layers,
  Sparkles,
  Terminal,
  Zap,
  Box,
  Server,
  Atom,
  Bot,
  Cloud,
  Shield,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { spiderAudio } from "@/lib/spider-audio";

interface TechItem {
  name: string;
  category: string;
  icon: LucideIcon;
  color: string;
}

const row1: TechItem[] = [
  { name: "Next.js", category: "Full-Stack", icon: Zap, color: "#CC0000" },
  { name: "React 19", category: "UI", icon: Atom, color: "#0047FF" },
  { name: "TypeScript", category: "Language", icon: Code2, color: "#0047FF" },
  { name: "Tailwind CSS v4", category: "Styling", icon: Flame, color: "#38BDF8" },
  { name: "Supabase", category: "Auth & DB", icon: Cloud, color: "#3ECF8E" },
  { name: "PostgreSQL", category: "Database", icon: Database, color: "#0047FF" },
  { name: "Node.js", category: "Runtime", icon: Server, color: "#6CC24A" },
  { name: "Python", category: "AI & Scripts", icon: Cpu, color: "#EAB308" },
];

const row2: TechItem[] = [
  { name: "Arch & Kali Linux", category: "Systems", icon: Terminal, color: "#1793D1" },
  { name: "Hyprland", category: "Desktop", icon: Layers, color: "#66D9E8" },
  { name: "Web Security", category: "AppSec", icon: Shield, color: "#CC0000" },
  { name: "Local AI", category: "Voice & LLM", icon: Bot, color: "#A855F7" },
  { name: "Three.js / R3F", category: "3D WebGL", icon: Box, color: "#CC0000" },
  { name: "AWS Lambda & CDK", category: "Cloud", icon: Cloud, color: "#FF8800" },
  { name: "Framer Motion", category: "Animation", icon: Sparkles, color: "#FF0080" },
  { name: "Git", category: "Workflow", icon: Terminal, color: "#F05032" },
];

export const TechMarquee = memo(function TechMarquee() {
  const sfxEnabled = useStore((s) => s.sfxEnabled);

  return (
    <div className="relative w-full py-10 overflow-hidden bg-[#080810]/60 border-y border-white/[0.04]">
      {/* Edge gradient masks */}
      <div className="absolute left-0 top-0 bottom-0 w-20 md:w-40 bg-gradient-to-r from-[#080810] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-20 md:w-40 bg-gradient-to-l from-[#080810] to-transparent z-10 pointer-events-none" />

      {/* Row 1 */}
      <div className="flex overflow-hidden mb-4 group/row1">
        <div className="animate-marquee-left group-hover/row1:[animation-play-state:paused] flex gap-4 items-center">
          {[...row1, ...row1].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={`r1-${idx}`}
                onMouseEnter={() => {
                  if (sfxEnabled) spiderAudio.playBlip(720 + (idx % 8) * 28, 0.02);
                }}
                className="group flex items-center gap-3 px-4 py-2.5 rounded-sm bg-[#0c0c18] border border-white/[0.06] hover:border-[var(--skin-primary,#CC0000)]/70 transition-all duration-300 shrink-0 shadow-lg relative overflow-hidden"
              >
                <div
                  className="w-7 h-7 rounded flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{ background: `${item.color}18`, color: item.color }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-white/90 group-hover:text-white transition-colors">
                    {item.name}
                  </span>
                  <span className="font-mono text-[9px] text-white/45 uppercase tracking-wider">
                    {item.category}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Row 2 */}
      <div className="flex overflow-hidden group/row2">
        <div className="animate-marquee-right group-hover/row2:[animation-play-state:paused] flex gap-4 items-center">
          {[...row2, ...row2].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={`r2-${idx}`}
                onMouseEnter={() => {
                  if (sfxEnabled) spiderAudio.playBlip(680 + (idx % 8) * 32, 0.02);
                }}
                className="group flex items-center gap-3 px-4 py-2.5 rounded-sm bg-[#0c0c18] border border-white/[0.06] hover:border-[var(--skin-accent,#0047FF)]/70 transition-all duration-300 shrink-0 shadow-lg relative overflow-hidden"
              >
                <div
                  className="w-7 h-7 rounded flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{ background: `${item.color}18`, color: item.color }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-white/90 group-hover:text-white transition-colors">
                    {item.name}
                  </span>
                  <span className="font-mono text-[9px] text-white/45 uppercase tracking-wider">
                    {item.category}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});
