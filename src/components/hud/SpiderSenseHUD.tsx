"use client";

import { useEffect, useState, useCallback } from "react";
import { useStore } from "@/lib/store";
import { spiderAudio } from "@/lib/spider-audio";

// ── Minimal Spider-Sense HUD Overlay ───────────────────────────
// Compact, collapsible HUD showing active section, scroll %, and suit.

export function SpiderSenseHUD() {
  const scrollProgress = useStore((s) => s.scrollProgress);
  const activeSection = useStore((s) => s.activeSection);
  const skin = useStore((s) => s.skin);
  const sfxEnabled = useStore((s) => s.sfxEnabled);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const scrollPct = Math.round(scrollProgress * 100);
  const sectionLabel = activeSection.toUpperCase();

  const toggleCollapse = useCallback(() => {
    if (sfxEnabled) spiderAudio.playBlip(isCollapsed ? 880 : 640, 0.03);
    setIsCollapsed((v) => !v);
  }, [isCollapsed, sfxEnabled]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key.toLowerCase() === "h") {
        toggleCollapse();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [toggleCollapse]);

  return (
    <div className="fixed top-20 right-4 z-[200] select-none hidden md:block">
      {isCollapsed ? (
        <button
          type="button"
          onClick={toggleCollapse}
          title="Expand Spider-Sense HUD — Press [H]"
          aria-label="Expand Spider-Sense HUD"
          className="flex items-center gap-2 px-3 py-1.5 rounded-sm bg-[#080810]/90 backdrop-blur-md border border-white/[0.1] hover:border-[var(--skin-primary,#CC0000)]/60 font-mono text-[9px] uppercase tracking-wider shadow-lg text-white/80 transition-all cursor-pointer"
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: "var(--skin-primary, #CC0000)" }}
          />
          <span>{sectionLabel}</span>
          <span className="text-white/40 font-bold ml-1">[+]</span>
        </button>
      ) : (
        <div className="relative font-mono text-[9px] uppercase tracking-widest leading-relaxed text-right p-3 rounded-sm bg-[#080810]/90 backdrop-blur-md border border-white/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.5)] space-y-1">
          <div className="flex items-center justify-between gap-3 text-white/40 border-b border-white/[0.06] pb-1">
            <span className="text-[8px] text-[var(--skin-primary,#CC0000)] font-bold tracking-tight">
              ● HUD
            </span>
            <button
              type="button"
              onClick={toggleCollapse}
              title="Collapse HUD — Press [H]"
              aria-label="Collapse HUD"
              className="text-[8px] text-white/50 hover:text-white transition-colors cursor-pointer px-1"
            >
              [—]
            </button>
          </div>

          <div style={{ color: "var(--skin-primary, #CC0000)" }}>
            SECTION: <span className="text-white/80">{sectionLabel}</span>
          </div>
          <div style={{ color: "var(--skin-primary, #CC0000)" }}>
            SCROLL: <span className="text-white/80">{scrollPct}%</span>
          </div>
          <div style={{ color: "var(--skin-accent, #0047FF)" }}>
            SUIT: <span className="text-white/80">{skin.toUpperCase()}</span>
          </div>
        </div>
      )}
    </div>
  );
}
