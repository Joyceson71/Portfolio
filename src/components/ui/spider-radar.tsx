"use client";

import { useState, useEffect, useCallback } from "react";
import { Volume2, VolumeX, Shield, Crosshair, Radio } from "lucide-react";
import { spiderAudio } from "@/lib/spider-audio";
import { useStore } from "@/lib/store";
import { PROFILE } from "@/lib/constants";

interface RadarBlip {
  id: string;
  x: number;
  y: number;
  color: string;
}

export function SpiderRadarHUD() {
  const sfxEnabled = useStore((s) => s.sfxEnabled);
  const toggleSfx = useStore((s) => s.toggleSfx);

  const [blips, setBlips] = useState<RadarBlip[]>([
    { id: "web", x: 65, y: 35, color: "var(--skin-primary, #CC0000)" },
    { id: "sec", x: 32, y: 68, color: "var(--skin-accent, #0047FF)" },
    { id: "sys", x: 70, y: 72, color: "#eab308" },
  ]);

  const [isPinging, setIsPinging] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.hidden) return;
      setBlips((prev) =>
        prev.map((b, i) => {
          const angle = Math.random() * Math.PI * 2;
          const radius = 18 + Math.random() * 20;
          const centerShift = i === 0 ? 50 : i === 1 ? 45 : 55;
          return {
            ...b,
            x: Math.min(82, Math.max(18, centerShift + Math.cos(angle) * radius)),
            y: Math.min(82, Math.max(18, centerShift + Math.sin(angle) * radius)),
          };
        })
      );
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleManualPing = useCallback(() => {
    if (sfxEnabled) {
      spiderAudio.playRadarPing();
    }
    setIsPinging(true);
    setTimeout(() => setIsPinging(false), 1800);
  }, [sfxEnabled]);

  return (
    <div
      className="relative flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-sm bg-[#0d0d1a]/85 border backdrop-blur-md transition-colors duration-300 shadow-lg"
      style={{ borderColor: "var(--skin-border, rgba(204,0,0,0.25))" }}
    >
      {/* Left: Radar Graphic */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleManualPing}
          aria-label="Trigger radar pulse"
          className="relative w-14 h-14 rounded-full border flex items-center justify-center bg-black/50 overflow-hidden shrink-0 transition-colors duration-300 cursor-pointer group"
          style={{ borderColor: "var(--skin-border, rgba(204,0,0,0.4))" }}
        >
          <div className="absolute inset-2 rounded-full border border-white/10" />
          <div className="absolute w-full h-[1px] bg-white/10" />
          <div className="absolute h-full w-[1px] bg-white/10" />

          <div
            className={`absolute inset-0 pointer-events-none ${isPinging ? "animate-spin" : "animate-radar"}`}
            style={{ animationDuration: isPinging ? "1s" : "5s" }}
          >
            <div
              className="w-1/2 h-1/2 origin-bottom-right"
              style={{
                background:
                  "linear-gradient(to top right, var(--skin-primary, #CC0000), transparent)",
                opacity: isPinging ? 0.55 : 0.3,
              }}
            />
          </div>

          {blips.map((blip) => (
            <div
              key={blip.id}
              className="absolute w-1.5 h-1.5 rounded-full pointer-events-none"
              style={{
                left: `${blip.x}%`,
                top: `${blip.y}%`,
                transform: "translate(-50%, -50%)",
                background: blip.color,
              }}
            />
          ))}

          <Crosshair
            className="w-3.5 h-3.5 relative z-10 opacity-75"
            style={{ color: "var(--skin-primary, #CC0000)" }}
          />
        </button>

        <div className="flex flex-col text-left">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white/90">
              {PROFILE.name}
            </span>
          </div>
          <span className="font-mono text-[11px] text-white/60">
            {PROFILE.title}
          </span>
          <span
            className="font-mono text-[10px] tracking-wider mt-0.5"
            style={{ color: "var(--skin-accent, #0047FF)" }}
          >
            {PROFILE.education} · {PROFILE.college}
          </span>
        </div>
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleManualPing}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-white/[0.04] border border-white/10 hover:border-[var(--skin-primary,#CC0000)]/60 text-white/80 hover:text-white transition-all text-xs font-mono cursor-pointer"
        >
          <Radio
            className={`w-3.5 h-3.5 ${isPinging ? "animate-pulse text-[var(--skin-primary,#CC0000)]" : "text-white/60"}`}
          />
          <span className="hidden sm:inline">PING</span>
        </button>

        <button
          type="button"
          onClick={toggleSfx}
          className="flex items-center gap-2 px-3 py-1.5 rounded-sm bg-white/[0.04] border border-white/10 hover:border-white/30 text-white/80 hover:text-white transition-all text-xs font-mono cursor-pointer"
        >
          {!sfxEnabled ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-white/50" />
              <span>SFX: OFF</span>
            </>
          ) : (
            <>
              <Volume2
                className="w-3.5 h-3.5"
                style={{ color: "var(--skin-primary, #CC0000)" }}
              />
              <span style={{ color: "var(--skin-primary, #CC0000)" }}>
                SFX: ON
              </span>
            </>
          )}
        </button>

        <div
          className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-sm border font-mono text-xs"
          style={{
            background: "rgba(255,255,255,0.03)",
            borderColor: "var(--skin-border, rgba(204,0,0,0.3))",
            color: "var(--skin-primary, #CC0000)",
          }}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>OPEN TO WORK</span>
        </div>
      </div>
    </div>
  );
}
