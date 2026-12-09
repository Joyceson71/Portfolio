"use client";

import { useEffect, useState, useCallback, useMemo, useRef, memo } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  Github,
  ExternalLink,
  Send,
  ArrowUp,
  Mail,
  Info,
  X,
  Shield,
  Terminal,
  Cpu,
  Layers,
} from "lucide-react";

// HUD
import { SkinSwitcher } from "@/components/hud/SkinSwitcher";
import { SfxToggle } from "@/components/hud/SfxToggle";

// UI sections
import { ScrambleText } from "@/components/ui/scramble-text";
import { TechMarquee } from "@/components/ui/tech-marquee";
import { SpiderRadarHUD } from "@/components/ui/spider-radar";
import { BentoGrid } from "@/components/ui/bento-grid";
import { CredentialsSection } from "@/components/ui/credentials";
import { ProjectDetailModal } from "@/components/ui/project-detail-modal";
import { InteractiveTerminal } from "@/components/ui/interactive-terminal";

// Store & constants
import { useStore } from "@/lib/store";
import { spiderAudio } from "@/lib/spider-audio";
import {
  PROFILE,
  NAV_LINKS,
  HERO_TITLES,
  PROJECTS,
  FILTER_TABS,
  SKILL_CATEGORIES,
  type FilterId,
  type ProjectDetail,
  type SkillCluster,
} from "@/lib/constants";

// 3D Canvas — ssr:false
const SceneRoot = dynamic(
  () => import("@/components/canvas/SceneRoot").then((m) => m.SceneRoot),
  { ssr: false, loading: () => null }
);

const CLUSTER_ICONS: Record<SkillCluster, typeof Shield> = {
  web: Layers,
  security: Shield,
  ai: Cpu,
  creative: Terminal,
};

// ── Project Card ─────────────────────────────────────────────────
const ProjectCard = memo(function ProjectCard({
  p,
  i,
  onOpen,
}: {
  p: ProjectDetail;
  i: number;
  onOpen: (p: ProjectDetail) => void;
}) {
  const sfxEnabled = useStore((s) => s.sfxEnabled);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(i * 0.06, 0.3) }}
      whileHover={{ y: -4 }}
      onMouseEnter={() => {
        if (sfxEnabled) spiderAudio.playBlip(650 + i * 35, 0.03);
      }}
      className={`web-panel card-shimmer group p-6 md:p-8 rounded-sm hover:border-[var(--skin-primary,#7C3AED)]/70 transition-all duration-300 flex flex-col justify-between relative overflow-hidden ${
        p.title === "GhostOS"
          ? "md:col-span-2 border-[var(--skin-primary,#7C3AED)]/50 bg-[#130D20]/85"
          : ""
      }`}
    >
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[var(--skin-primary,#CC0000)] via-[var(--skin-accent,#0047FF)] to-transparent opacity-40 group-hover:opacity-100 transition-opacity" />

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span
              className="font-mono text-xs font-bold"
              style={{ color: "var(--skin-primary,#CC0000)" }}
            >
              0{p.id}
            </span>
            <span className="font-mono text-[10px] text-white/55 uppercase">
              · {p.kind}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {p.status && (
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
                {p.status}
              </span>
            )}
            <span className="web-tag">{p.category}</span>
          </div>
        </div>

        <h3 className="text-2xl font-bold text-white group-hover:text-[var(--skin-primary,#CC0000)] transition-colors mb-1">
          {p.title}
        </h3>
        <p
          className="font-mono text-xs mb-3"
          style={{ color: "var(--skin-accent,#0047FF)" }}
        >
          {p.tagline}
        </p>
        <p className="text-white/70 text-sm leading-relaxed mb-5">{p.desc}</p>

        <div className="mb-5">
          <button
            type="button"
            onClick={() => {
              if (sfxEnabled) spiderAudio.playBlip(800, 0.04);
              onOpen(p);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-mono hover:underline cursor-pointer"
            style={{ color: "var(--skin-accent,#0047FF)" }}
          >
            <Info className="w-3.5 h-3.5" />
            <span>Project Details</span>
          </button>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap gap-2 pt-4 border-t border-white/[0.06] mb-5">
          {p.tech.map((t) => (
            <span
              key={t}
              className="font-mono text-[10px] text-white/65 px-2 py-0.5 rounded bg-white/[0.03] border border-white/10"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-4">
            <a
              href={p.github}
              target="_blank"
              rel="noreferrer"
              className="text-white/60 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-mono"
            >
              <Github className="w-4 h-4" />
              <span>Source</span>
            </a>
            {p.demo && (
              <a
                href={p.demo}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  if (sfxEnabled) spiderAudio.playBlip(820, 0.03);
                }}
                className="text-white/75 hover:text-[var(--skin-primary,#CC0000)] transition-colors flex items-center gap-1.5 text-xs font-mono"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Live Demo</span>
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={() => onOpen(p)}
            aria-label={`Inspect ${p.title} details`}
            className="text-white/45 hover:text-[var(--skin-primary,#CC0000)] transition-colors cursor-pointer p-1"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
});

// ── Contact Form ──────────────────────────────────────────────────
function ContactForm() {
  const sfxEnabled = useStore((s) => s.sfxEnabled);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setStatus("sending");
      setErrorMsg("");
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, website: "" }),
        });
        const data = await res.json();
        if (!res.ok) {
          setStatus("error");
          setErrorMsg(data.error || "Unable to send message.");
          return;
        }
        if (sfxEnabled) spiderAudio.playWebShoot();
        setStatus("sent");
      } catch {
        setStatus("error");
        setErrorMsg("Network error. Please try again.");
      }
    },
    [form, sfxEnabled]
  );

  if (status === "sent") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-12"
      >
        <h3 className="text-2xl font-bold text-white mb-2">
          Message Delivered
        </h3>
        <p className="text-white/70 font-mono text-sm">
          Thank you for reaching out. {PROFILE.name} will get back to you shortly.
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label
            htmlFor="contact-name"
            className="font-mono text-[10px] uppercase tracking-widest text-white/60"
          >
            Your Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Your name"
            className="web-input"
          />
        </div>
        <div className="space-y-2">
          <label
            htmlFor="contact-email"
            className="font-mono text-[10px] uppercase tracking-widest text-white/60"
          >
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            required
            maxLength={120}
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="you@example.com"
            className="web-input"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="contact-message"
          className="font-mono text-[10px] uppercase tracking-widest text-white/60"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          minLength={10}
          maxLength={2000}
          value={form.message}
          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
          placeholder="Tell me about an internship, entry-level role, or open-source collaboration..."
          className="web-input resize-none"
        />
      </div>

      {status === "error" && (
        <p role="alert" className="font-mono text-xs text-red-300">
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="spider-btn w-full justify-center py-4 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
      >
        {status === "sending" ? (
          <>
            <svg
              className="animate-spin w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
            Sending…
          </>
        ) : (
          <>
            Send Message
            <Send className="w-4 h-4" />
          </>
        )}
      </button>
    </form>
  );
}

// ═══════════════════════════════════════════════════════════════
//  MAIN PAGE
// ═══════════════════════════════════════════════════════════════
export default function Home() {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [scrolled, setScrolled] = useState(false);
  const [heroTitleIndex, setHeroTitleIndex] = useState(0);
  const [selectedFilter, setSelectedFilter] = useState<FilterId>("all");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeProjectModal, setActiveProjectModal] =
    useState<ProjectDetail | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const sfxEnabled = useStore((s) => s.sfxEnabled);
  const rafMouseRef = useRef<number>(0);

  useEffect(() => {
    spiderAudio.syncWithStore(sfxEnabled);
  }, [sfxEnabled]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    let latestX = 0;
    let latestY = 0;
    const onMouse = (e: MouseEvent) => {
      if (prefersReducedMotion || isCoarsePointer) return;
      latestX = (e.clientX / window.innerWidth - 0.5) * 2;
      latestY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!rafMouseRef.current) {
        rafMouseRef.current = requestAnimationFrame(() => {
          rafMouseRef.current = 0;
          setMouse({ x: latestX, y: latestY });
        });
      }
    };

    const onScroll = () => setScrolled(window.scrollY > 60);
    const titleInterval = setInterval(() => {
      if (!document.hidden) {
        setHeroTitleIndex((prev) => (prev + 1) % HERO_TITLES.length);
      }
    }, 3500);

    window.addEventListener("mousemove", onMouse, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("scroll", onScroll);
      if (rafMouseRef.current) cancelAnimationFrame(rafMouseRef.current);
      clearInterval(titleInterval);
    };
  }, []);

  const handleCopyEmail = useCallback(() => {
    if (sfxEnabled) spiderAudio.playBlip(920, 0.08);
    navigator.clipboard.writeText(PROFILE.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  }, [sfxEnabled]);

  const filteredProjects = useMemo(
    () =>
      selectedFilter === "all"
        ? PROJECTS
        : PROJECTS.filter((p) => p.filter === selectedFilter),
    [selectedFilter]
  );

  return (
    <main className="relative w-full bg-[#050309] text-[#D8D4E8] overflow-x-hidden cyber-grid">
      {/* ══ FIXED 3D CANVAS ══ */}
      <div className="scene-canvas" aria-hidden="true">
        <SceneRoot mouseX={mouse.x} mouseY={mouse.y} />
      </div>

      {/* ══ NAVBAR ══ */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 h-16 transition-all duration-500 ${
          scrolled
            ? "bg-[#050309]/92 backdrop-blur-xl border-b border-[#29203B] shadow-xl"
            : "bg-transparent"
        }`}
      >
        <Link
          href="/"
          onClick={() => {
            if (sfxEnabled) spiderAudio.playBlip(800, 0.05);
          }}
          className="font-bold text-lg text-[#D8D4E8] tracking-tight flex items-center gap-2 group"
        >
          <span
            className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_var(--skin-primary,#7C3AED)] group-hover:scale-125 transition-transform"
            style={{ background: "var(--skin-primary,#7C3AED)" }}
          />
          <span className="font-mono tracking-widest">GHOST</span>
          <span className="font-mono text-[10px] text-[#8B829C] hidden sm:inline ml-1 uppercase">
            {"// "}{PROFILE.shortName}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              onMouseEnter={() => {
                if (sfxEnabled) spiderAudio.playBlip(700, 0.02);
              }}
              className="text-xs font-mono tracking-wider uppercase text-white/70 hover:text-[var(--skin-primary,#CC0000)] transition-colors relative group"
            >
              {l.label}
              <span
                className="absolute -bottom-0.5 left-0 w-0 h-px group-hover:w-full transition-all duration-300"
                style={{ background: "var(--skin-primary,#CC0000)" }}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <SfxToggle />
          <SkinSwitcher />
          <a
            href="#contact"
            onClick={() => {
              if (sfxEnabled) spiderAudio.playWebShoot();
            }}
            className="spider-btn text-xs py-2 px-5 hidden sm:inline-flex"
          >
            Contact
          </a>
          <button
            id="mobile-nav-toggle"
            type="button"
            aria-label="Toggle mobile navigation"
            aria-expanded={mobileNavOpen}
            onClick={() => {
              setMobileNavOpen((v) => !v);
              if (sfxEnabled) spiderAudio.playBlip(700, 0.03);
            }}
            className="lg:hidden flex flex-col justify-center items-center w-9 h-9 gap-[5px] text-white/80 hover:text-white transition-colors"
          >
            {mobileNavOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <>
                <span className="hamburger-line" />
                <span className="hamburger-line" />
                <span className="hamburger-line" />
              </>
            )}
          </button>
        </div>
      </header>

      {/* ══ MOBILE NAV DRAWER ══ */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed top-16 left-0 right-0 z-40 bg-[#080810]/96 backdrop-blur-2xl border-b border-[var(--skin-primary,#CC0000)]/20 py-6 px-8 flex flex-col gap-5"
          >
            {NAV_LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => {
                  setMobileNavOpen(false);
                  if (sfxEnabled) spiderAudio.playBlip(700, 0.02);
                }}
                className="font-mono text-sm tracking-wider uppercase text-white/80 hover:text-[var(--skin-primary,#CC0000)] transition-colors flex items-center gap-3"
              >
                <span
                  className="w-4 h-px"
                  style={{ background: "var(--skin-primary,#CC0000)" }}
                />
                {l.label}
              </Link>
            ))}
            <a
              href="#contact"
              onClick={() => {
                setMobileNavOpen(false);
                if (sfxEnabled) spiderAudio.playWebShoot();
              }}
              className="spider-btn text-xs py-2.5 px-5 self-start mt-2"
            >
              Contact
            </a>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* ══ HERO ══ */}
      <section
        id="home"
        className="relative w-full min-h-screen overflow-hidden flex items-center pt-20"
      >
        <div
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 20%, #080810 85%)",
          }}
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-48 z-[1] pointer-events-none"
          style={{
            background: "linear-gradient(to top, #080810 0%, transparent 100%)",
          }}
        />

        <div className="relative z-10 container mx-auto px-6 md:px-12 max-w-7xl py-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Live Role Badge */}
            <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#0c0c18]/85 border border-[var(--skin-primary,#CC0000)]/30 backdrop-blur-md mb-6 shadow-[0_0_15px_rgba(204,0,0,0.15)]">
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ background: "var(--skin-primary,#CC0000)" }}
              />
              <span className="font-mono text-xs font-bold text-white tracking-widest uppercase">
                <ScrambleText
                  text={HERO_TITLES[heroTitleIndex]}
                  triggerKey={heroTitleIndex}
                />
              </span>
              <span className="text-white/20 hidden sm:inline">|</span>
              <span
                className="font-mono text-[10px] tracking-wider uppercase hidden sm:inline"
                style={{ color: "var(--skin-accent,#0047FF)" }}
              >
                {PROFILE.college}
              </span>
            </div>

            {/* Title */}
            <h1 className="font-bold text-[clamp(3rem,9vw,7.5rem)] leading-[0.92] tracking-tight mb-4 max-w-5xl">
              <span className="text-spider">GHOST</span>
            </h1>

            <p className="text-xl md:text-2xl font-semibold text-[#D8D4E8] mb-2">
              {PROFILE.name}
            </p>
            <p className="font-mono text-xs md:text-sm uppercase tracking-widest text-[#A855F7] mb-5">
              {PROFILE.title}
            </p>
            <p className="text-[#8B829C] text-base md:text-lg max-w-2xl mb-8 leading-relaxed italic">
              &ldquo;Building software. Exploring systems. Securing the unseen.&rdquo;
            </p>

            {/* Quick Facts Strip (Authentic Only) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mb-10 p-4 rounded-sm bg-[#0c0c18]/70 border border-white/[0.08] backdrop-blur-sm">
              <div>
                <span className="font-mono text-[10px] text-white/50 uppercase tracking-wider block">
                  Education
                </span>
                <span className="font-mono text-xs md:text-sm font-semibold text-white">
                  {PROFILE.education}
                </span>
              </div>
              <div>
                <span className="font-mono text-[10px] text-white/50 uppercase tracking-wider block">
                  Focus
                </span>
                <span
                  className="font-mono text-xs md:text-sm font-semibold"
                  style={{ color: "var(--skin-primary,#CC0000)" }}
                >
                  {PROFILE.careerDirection}
                </span>
              </div>
              <div>
                <span className="font-mono text-[10px] text-white/50 uppercase tracking-wider block">
                  Availability
                </span>
                <span className="font-mono text-xs md:text-sm font-semibold text-emerald-400">
                  Internships &amp; Entry-Level
                </span>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#work"
                onClick={() => {
                  if (sfxEnabled) spiderAudio.playWebShoot();
                }}
                className="spider-btn"
              >
                Explore Projects <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => {
                  if (sfxEnabled) spiderAudio.playBlip(820, 0.03);
                }}
                className="spider-btn-outline flex items-center gap-2"
              >
                <Github className="w-4 h-4" />
                GitHub
              </a>
              <a
                href="#contact"
                onClick={() => {
                  if (sfxEnabled) spiderAudio.playBlip(750, 0.05);
                }}
                className="font-mono text-xs text-[#D8D4E8]/80 hover:text-white px-4 py-3 rounded border border-[#29203B] hover:border-[#7C3AED] transition-all flex items-center gap-2"
              >
                <Mail className="w-3.5 h-3.5" />
                Contact
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="font-mono text-xs text-[#8B829C] hover:text-[#D8D4E8] px-4 py-3 rounded border border-[#29203B] hover:border-[#7C3AED]/60 transition-all flex items-center gap-2 cursor-pointer"
              >
                {copiedEmail ? "Copied!" : "Copy Email"}
              </button>
            </div>
          </motion.div>
        </div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 pointer-events-none"
        >
          <div className="w-px h-10 bg-gradient-to-b from-[var(--skin-primary,#CC0000)] via-[var(--skin-accent,#0047FF)] to-transparent" />
          <span className="font-mono text-[9px] text-white/45 uppercase tracking-[0.3em]">
            SCROLL TO EXPLORE
          </span>
        </motion.div>
      </section>

      {/* ══ SPIDER-SENSE RADAR HUD BAR ══ */}
      <section className="container mx-auto px-6 md:px-12 max-w-7xl -mt-8 relative z-20">
        <SpiderRadarHUD />
      </section>

      {/* ══ WORK / PROJECTS (Primary Focus) ══ */}
      <section
        id="work"
        className="relative w-full py-24 md:py-32 overflow-hidden"
      >
        <span className="web-num right-[-3vw] top-[-2vh]">01</span>
        <div className="container mx-auto px-6 md:px-12 max-w-7xl relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6 }}
            >
              <div className="web-label mb-4">Verified Repositories</div>
              <h2 className="font-bold text-[clamp(2.2rem,5.5vw,4.5rem)] leading-[0.95] tracking-tight">
                <span className="text-white">Featured</span>{" "}
                <span className="text-spider">projects.</span>
              </h2>
            </motion.div>

            {/* Filters */}
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filter projects by category"
            >
              {FILTER_TABS.map((f) => (
                <button
                  key={f.id}
                  id={`filter-${f.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selectedFilter === f.id}
                  onClick={() => {
                    if (sfxEnabled) spiderAudio.playBlip(750, 0.03);
                    setSelectedFilter(f.id);
                  }}
                  className={`font-mono text-xs uppercase px-3.5 py-1.5 rounded transition-all font-semibold cursor-pointer ${
                    selectedFilter === f.id
                      ? "border border-white/20"
                      : "bg-[#0c0c18] text-white/65 border border-white/10 hover:text-white hover:border-white/30"
                  }`}
                  style={
                    selectedFilter === f.id
                      ? {
                          background: "var(--skin-primary, #CC0000)",
                          color: "var(--skin-btn-text, #ffffff)",
                          boxShadow:
                            "0 0 16px var(--skin-glow, rgba(204,0,0,0.5))",
                        }
                      : {}
                  }
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AnimatePresence>
              {filteredProjects.map((p, i) => (
                <ProjectCard
                  key={p.id}
                  p={p}
                  i={i}
                  onOpen={setActiveProjectModal}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ══ ORIGINS / BENTO GRID ══ */}
      <section
        id="origins"
        className="relative w-full py-24 md:py-32 overflow-hidden"
      >
        <span className="web-num left-[-3vw] top-[-2vh]">02</span>
        <div className="container mx-auto px-6 md:px-12 max-w-7xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="mb-14"
          >
            <div className="web-label mb-4">Profile &amp; Focus</div>
            <h2 className="font-bold text-[clamp(2.2rem,5.5vw,4.5rem)] leading-[0.95] tracking-tight">
              <span className="text-white">Engineering</span>{" "}
              <span className="text-spider">foundations.</span>
            </h2>
          </motion.div>
          <BentoGrid />

          {/* Interactive Console Terminal */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-8"
          >
            <InteractiveTerminal />
          </motion.div>
        </div>
      </section>

      {/* ══ ARSENAL / CATEGORIZED TECHNOLOGIES ══ */}
      <section id="arsenal" className="relative w-full py-20 md:py-28 overflow-hidden">
        <span className="web-num right-[-3vw] top-[-2vh]">03</span>
        <div className="container mx-auto px-6 md:px-12 max-w-7xl mb-10 relative z-10">
          <div className="web-label mb-4">Technical Stack</div>
          <h2 className="font-bold text-[clamp(2.2rem,5.5vw,4.5rem)] leading-[0.95] tracking-tight mb-12">
            <span className="text-white">Tools &amp;</span>{" "}
            <span className="text-web">technologies.</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SKILL_CATEGORIES.map((category) => {
              const Icon = CLUSTER_ICONS[category.id];
              return (
                <div
                  key={category.id}
                  className="web-panel p-6 rounded-sm border border-white/[0.08]"
                >
                  <div className="flex items-center gap-2.5 mb-4">
                    <Icon
                      className="w-4 h-4"
                      style={{ color: "var(--skin-primary,#CC0000)" }}
                    />
                    <h3 className="font-mono text-xs uppercase tracking-widest text-white font-bold">
                      {category.label}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {category.items.map((item) => (
                      <span
                        key={item.name}
                        className="font-mono text-xs px-3 py-1.5 rounded-sm bg-white/[0.04] border border-white/10 text-white/85 flex items-center gap-2"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ background: item.color }}
                        />
                        {item.name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <TechMarquee />
      </section>

      {/* ══ EDUCATION & FOCUS ══ */}
      <section
        id="education"
        className="relative w-full py-24 md:py-32 overflow-hidden"
      >
        <span className="web-num left-[-3vw] top-[-2vh]">04</span>
        <div className="container mx-auto px-6 md:px-12 max-w-7xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="mb-14"
          >
            <div className="web-label mb-4">Academic &amp; Learning</div>
            <h2 className="font-bold text-[clamp(2.2rem,5.5vw,4.5rem)] leading-[0.95] tracking-tight">
              <span className="text-white">Education &amp;</span>{" "}
              <span className="text-web">focus areas.</span>
            </h2>
          </motion.div>
          <CredentialsSection />
        </div>
      </section>

      {/* ══ CONTACT ══ */}
      <section
        id="contact"
        className="relative w-full py-24 md:py-32 overflow-hidden"
      >
        <span className="web-num right-[-3vw] top-[-2vh]">05</span>
        <div className="container mx-auto px-6 md:px-12 max-w-4xl relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex justify-center mb-4">
              <div className="web-label">Get in Touch</div>
            </div>
            <h2 className="font-bold text-[clamp(2.4rem,6.5vw,5rem)] leading-[0.95] tracking-tight mb-6">
              <span className="text-white">Start a</span>{" "}
              <span className="text-spider">conversation.</span>
            </h2>
            <p className="text-white/70 text-base md:text-lg mb-12 max-w-xl mx-auto leading-relaxed">
              {PROFILE.availability}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="web-panel p-8 md:p-12 text-left rounded-sm"
          >
            <ContactForm />

            <div className="pt-8 mt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-white/60">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>DIRECT EMAIL: {PROFILE.email}</span>
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                style={{ color: "var(--skin-primary,#CC0000)" }}
                className="hover:underline cursor-pointer"
              >
                {copiedEmail ? "Copied!" : "Copy Email"}
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer className="border-t border-white/[0.08] bg-[#06060c] py-12 px-6 md:px-12 relative z-20">
        <div className="container mx-auto max-w-7xl flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-bold text-lg text-white tracking-tight flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ background: "var(--skin-primary,#CC0000)" }}
              />
              <span>{PROFILE.name.toUpperCase()}</span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
              {PROFILE.title} · {PROFILE.college}
            </span>
          </div>

          <div className="flex items-center gap-6">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              onMouseEnter={() => {
                if (sfxEnabled) spiderAudio.playBlip(800, 0.02);
              }}
              className="social-link text-white/60 font-mono text-xs"
            >
              <Github className="w-4 h-4" />
              <span>GitHub</span>
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              onMouseEnter={() => {
                if (sfxEnabled) spiderAudio.playBlip(840, 0.02);
              }}
              className="social-link text-white/60 font-mono text-xs"
            >
              <Mail className="w-4 h-4" />
              <span>Email</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => {
              if (sfxEnabled) spiderAudio.playWebShoot();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded bg-white/[0.04] border border-white/10 hover:border-[var(--skin-primary,#CC0000)] text-white/70 hover:text-white text-xs font-mono transition-all cursor-pointer"
          >
            <span>BACK TO TOP</span>
            <ArrowUp
              className="w-3.5 h-3.5"
              style={{ color: "var(--skin-primary,#CC0000)" }}
            />
          </button>
        </div>
      </footer>

      {/* ══ PROJECT DETAIL MODAL ══ */}
      <ProjectDetailModal
        project={activeProjectModal}
        onClose={() => setActiveProjectModal(null)}
      />
    </main>
  );
}
