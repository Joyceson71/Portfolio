"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUpRight, Github, Mail, Send, ChevronRight } from "lucide-react";
import { PROFILE, PROJECTS, SKILL_CATEGORIES } from "@/lib/constants";

const Apparition = dynamic(() => import("@/components/canvas/Apparition").then((m) => m.Apparition), { ssr: false, loading: () => <div className="apparition-placeholder" aria-hidden="true" /> });

const chapters = [
  ["00", "Entrance", "entrance"], ["01", "Presence", "presence"], ["02", "Archive", "archive"],
  ["03", "GhostOS", "ghostos"], ["04", "Luna", "luna"], ["05", "Arsenal", "arsenal"], ["06", "Transmission", "transmission"],
] as const;

const disciplines = [
  { name: "Frontend", items: ["Next.js App Router", "React 19", "TypeScript", "Tailwind CSS"] },
  { name: "Backend", items: ["Node.js", "REST APIs", "Supabase", "PostgreSQL"] },
  { name: "Databases", items: ["PostgreSQL", "Supabase", "Row Level Security"] },
  { name: "Linux & Systems", items: ["Arch Linux", "Kali Linux", "Hyprland", "Bash", "systemd"] },
  { name: "Cybersecurity", items: ["Web security fundamentals", "Input validation", "Secure API design"] },
  { name: "AI Development", items: ["Python", "Local and voice AI experiments", "Gemini Live API", "Vercel AI SDK"] },
  { name: "Developer Tools", items: ["Git", "GitHub", "Three.js", "React Three Fiber"] },
];

function ChapterNav() {
  const [active, setActive] = useState("entrance");
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const nodes = chapters.map(([, , id]) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: "-28% 0px -48% 0px", threshold: [0, .2, .55] });
    nodes.forEach((node) => observer.observe(node));
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    return () => { observer.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);
  return <>
    <div className="progress-line" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>
    <nav className="chapter-nav" aria-label="Portfolio chapters">
      {chapters.map(([number, title, id]) => <a key={id} href={`#${id}`} aria-label={`${number} ${title}`} className={active === id ? "is-active" : ""} aria-current={active === id ? "location" : undefined}>
        <span className="nav-number">{number}</span><span className="nav-title">{title}</span>
      </a>)}
    </nav>
    <a className="skip-link" href="#archive">Skip to projects</a>
  </>;
}

function Environment() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    let timer = 0;
    const update = () => {
      window.clearTimeout(timer);
      const compact = coarse.matches || window.innerWidth < 700;
      if (reduced.matches || compact) {
        setEnabled(false);
      } else {
        timer = window.setTimeout(() => setEnabled(true), 700);
      }
    };
    update();
    reduced.addEventListener("change", update);
    coarse.addEventListener("change", update);
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.clearTimeout(timer);
      reduced.removeEventListener("change", update);
      coarse.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return enabled ? <Apparition /> : <div className="apparition-placeholder" aria-hidden="true" />;
}

function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const submit = useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setState("sending"); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: form.get("name"), email: form.get("email"), message: form.get("message"), website: form.get("website") }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Message could not be sent.");
      setState("sent");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Network error. Please try again."); setState("error"); }
  }, []);
  if (state === "sent") return <p className="form-confirmation" role="status">Transmission received. Thank you for reaching out.</p>;
  return <form className="contact-form" onSubmit={submit}>
    <div className="honeypot" aria-hidden="true"><label htmlFor="website">Leave this field empty</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
    <label>Name<input name="name" required minLength={2} maxLength={80} autoComplete="name" /></label>
    <label>Email<input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
    <label>Message<textarea name="message" required minLength={10} maxLength={2000} rows={4} /></label>
    {state === "error" && <p className="form-error" role="alert">{error}</p>}
    <button className="text-action" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send transmission"}<Send size={15} aria-hidden="true" /></button>
  </form>;
}

function ProjectExhibit({ project, index }: { project: (typeof PROJECTS)[number]; index: number }) {
  const marks: Record<string, string> = { "Kings LMS": "LMS", "Quiz Arena": "QZ", "SmartBiz OS": "SB", "HackQuest — Meeting Compiler": "HQ", "J-RICE": "JR", "Web Plus Security": "W+S", "GHOST Portfolio": "GH" };
  return <article className={`exhibit exhibit-${index % 2 ? "right" : "left"}`}>
    <div className={`exhibit-art exhibit-art-${index % 7}`} aria-hidden="true"><span className="artifact-index">FILE / {String(project.id).padStart(2, "0")}</span><div className="artifact-motif"><span>01</span><span>02</span><span>03</span><i /><i /><i /><b /></div><span className="artifact-mark">{marks[project.title] || "◇"}</span><span className="artifact-caption">SIGNAL TRACE {String(index + 1).padStart(2, "0")}</span></div>
    <div className="exhibit-copy"><p className="eyebrow">{project.category} <span>· {project.status || project.kind}</span></p><h3>{project.title === "Quiz Arena" ? "Quiz App" : project.title}</h3><p className="exhibit-tagline">{project.tagline}</p><p className="body-copy">{project.desc}</p><div className="tech-list">{project.tech.map((tech) => <span key={tech}>{tech}</span>)}</div><div className="exhibit-links"><a href={project.github} target="_blank" rel="noreferrer">Repository <ArrowUpRight size={14} /></a>{project.demo && <a href={project.demo} target="_blank" rel="noreferrer">Live site <ArrowUpRight size={14} /></a>}</div></div>
  </article>;
}

export default function Home() {
  const archive = useMemo(() => PROJECTS.filter((p) => !["GhostOS", "LUNA-AI"].includes(p.title)), []);
  return <main className="ghost-world">
    <div className="world-grain" aria-hidden="true" /><div className="world-haze haze-one" aria-hidden="true" /><div className="world-haze haze-two" aria-hidden="true" />
    <div className="figure-fallback" aria-hidden="true" /><Environment />
    <ChapterNav />

    <section className="chapter entrance" id="entrance" aria-labelledby="site-title">
      <div className="entrance-copy"><p className="eyebrow">AN ARCHIVE OF ONE</p><h1 id="site-title">G H O S T</h1><p className="entrance-name">Joyceson Danielraj</p><p className="entrance-role">Full-Stack Developer <i>&</i> Cybersecurity Enthusiast</p><p className="whisper">“Not everything unseen is absent.”</p><div className="entrance-actions"><a className="text-action" href="#presence">Enter the archive <ArrowDown size={15} /></a><a className="quiet-action" href="#archive">Skip to projects <ChevronRight size={14} /></a></div></div>
      <span className="coordinate">13°04′ N&nbsp; / &nbsp;80°10′ E</span><span className="chapter-label">CHAPTER 00 <span>—</span> THE ENTRANCE</span>
    </section>

    <section className="chapter presence" id="presence" aria-labelledby="presence-title">
      <div className="chapter-heading"><p className="eyebrow">CHAPTER 01 / THE PRESENCE</p><span className="hairline" /></div>
      <div className="presence-layout"><div className="presence-figure"><div className="portrait-light" aria-hidden="true" /><p>01 — RESIDUAL FORM</p></div><div className="presence-copy"><p className="eyebrow">A PERSON, IN THE STATIC</p><h2 id="presence-title">Still becoming.</h2><p className="body-copy">I’m Joyceson, an Electronics and Communication Engineering student at Kings Engineering College. I build full-stack software and explore how Linux systems, web security, and local AI can meet in useful, carefully made tools.</p><p className="body-copy">My work moves between the screen and the system beneath it: interfaces, custom Linux environments, and experiments with private, locally run intelligence.</p><dl className="identity-list"><div><dt>STUDYING</dt><dd>Electronics & Communication Engineering</dd></div><div><dt>BUILDING</dt><dd>Web applications · Linux systems · AI experiments</dd></div><div><dt>INTERESTED IN</dt><dd>Software engineering · Web security · Local AI</dd></div></dl></div></div>
      <span className="chapter-label">CHAPTER 01 <span>—</span> THE PRESENCE</span>
    </section>

    <section className="chapter archive" id="archive" aria-labelledby="archive-title">
      <div className="chapter-heading"><p className="eyebrow">CHAPTER 02 / RECOVERED FILES</p><span className="hairline" /></div><div className="archive-heading"><h2 id="archive-title">The Archive</h2><p>Work recovered from different corners of the system.</p></div>
      <div className="exhibit-list">{archive.map((project, index) => <ProjectExhibit project={project} index={index} key={project.id} />)}</div>
      <span className="chapter-label">CHAPTER 02 <span>—</span> THE ARCHIVE</span>
    </section>

    <section className="chapter flagship ghostos" id="ghostos" aria-labelledby="ghostos-title">
      <div className="chapter-heading"><p className="eyebrow">CHAPTER 03 / SYSTEM STUDY</p><span className="hairline" /></div><div className="ghostos-visual" aria-hidden="true"><div className="orbit orbit-a" /><div className="orbit orbit-b" /><div className="ghostos-core"><span>G</span></div><div className="system-label label-a">ARCH LINUX <b>01</b></div><div className="system-label label-b">HYPRLAND <b>02</b></div><div className="system-label label-c">CUSTOM ISO <b>03</b></div></div>
      <div className="flagship-copy"><p className="eyebrow">INDEPENDENT SYSTEM / ALPHA</p><h2 id="ghostos-title">Ghost<span>OS</span></h2><p className="flagship-lede">A personal Arch-based Linux distribution, shaped around a Hyprland desktop.</p><p className="body-copy">GhostOS brings together upstream Linux, systemd and Pacman with a cohesive Hyprland desktop, system diagnostics, recovery utilities, and read-only security review tools.</p><div className="specimen-list"><div><span>BASE</span><strong>Arch Linux · systemd · Pacman · ext4</strong></div><div><span>DESKTOP</span><strong>Hyprland / Wayland</strong></div><div><span>TOOLS</span><strong>Diagnostics · recovery · security review</strong></div><div><span>RELEASE</span><strong>0.5.1 Alpha · pre-release</strong></div></div><div className="exhibit-links"><a href="https://github.com/Joyceson71/GhostOS" target="_blank" rel="noreferrer">Explore repository <ArrowUpRight size={14} /></a><a href="https://github.com/Joyceson71/GhostOS/releases/tag/v0.5.1-alpha" target="_blank" rel="noreferrer">0.5.1 Alpha release <ArrowUpRight size={14} /></a></div><p className="fine-print">Experimental pre-release; the project states it is not production-ready or security-hardened. No running-desktop screenshot is presented as a real capture.</p></div>
      <span className="chapter-label">CHAPTER 03 <span>—</span> GHOSTOS</span>
    </section>

    <section className="chapter flagship luna" id="luna" aria-labelledby="luna-title">
      <div className="chapter-heading"><p className="eyebrow">CHAPTER 04 / SIGNAL INTELLIGENCE</p><span className="hairline" /></div><div className="luna-visual" aria-hidden="true"><div className="luna-aura" /><div className="luna-orb"><span /><i /><b /></div><div className="waveform">{Array.from({ length: 29 }, (_, i) => <i key={i} style={{ "--bar": `${12 + ((i * 17) % 43)}%` } as React.CSSProperties} />)}</div><p>LISTENING / IDLE</p></div>
      <div className="flagship-copy"><p className="eyebrow">VOICE ASSISTANT ADAPTATION / EXPERIMENTAL</p><h2 id="luna-title">Luna</h2><p className="flagship-lede">A voice assistant experiment, still in progress.</p><p className="body-copy">LUNA-AI is a personal adaptation of the open-source LUNA 8.4 assistant. Its README describes Gemini Live audio streaming alongside optional local model providers including Ollama, LM Studio, llama.cpp, and vLLM.</p><div className="specimen-list"><div><span>ORIGIN</span><strong>Adaptation of LUNA 8.4</strong></div><div><span>RUNTIME</span><strong>Python · voice pipeline</strong></div><div><span>MODELS</span><strong>Gemini Live · local providers</strong></div><div><span>PRIVACY</span><strong>Processing depends on selected provider</strong></div><div><span>STATE</span><strong>Experimental</strong></div></div><p className="fine-print">Capabilities are described by the project README; this personal adaptation remains marked experimental.</p><div className="exhibit-links"><a href="https://github.com/Joyceson71/LUNA-AI" target="_blank" rel="noreferrer">Explore repository <ArrowUpRight size={14} /></a></div></div>
      <span className="chapter-label">CHAPTER 04 <span>—</span> LUNA</span>
    </section>

    <section className="chapter arsenal" id="arsenal" aria-labelledby="arsenal-title">
      <div className="chapter-heading"><p className="eyebrow">CHAPTER 05 / CONNECTED KNOWLEDGE</p><span className="hairline" /></div><div className="archive-heading"><h2 id="arsenal-title">The Arsenal</h2><p>A constellation of tools explored through projects and practice. No scores, just the map.</p></div><div className="constellation"><svg className="constellation-lines" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true"><path d="M120 120L360 205L580 95L850 175M360 205L245 390L580 95L690 350L850 175M245 390L690 350" /></svg>{disciplines.map((group, i) => <details className={`skill-node node-${i}`} key={group.name}><summary><span className="node-dot" /><span>{group.name}</span><span className="node-count">{String(group.items.length).padStart(2, "0")}</span></summary><ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul></details>)}</div><div className="skill-accessible"><p className="eyebrow">TEXT INDEX</p>{SKILL_CATEGORIES.map((group) => <p key={group.id}>{group.label}: {group.items.map((item) => item.name).join(" · ")}</p>)}</div>
      <span className="chapter-label">CHAPTER 05 <span>—</span> THE ARSENAL</span>
    </section>

    <section className="chapter transmission" id="transmission" aria-labelledby="transmission-title">
      <div className="chapter-heading"><p className="eyebrow">CHAPTER 06 / OUTBOUND SIGNAL</p><span className="hairline" /></div><div className="transmission-layout"><div className="transmission-copy"><p className="eyebrow">CHANNEL OPEN</p><h2 id="transmission-title">Establish<br />Contact</h2><p className="body-copy">Have a project, a question, or an open-source idea? Send a signal.</p><a className="contact-email" href={`mailto:${PROFILE.email}`}><Mail size={15} />{PROFILE.email}<ArrowUpRight size={14} /></a><div className="social-links"><a href={PROFILE.github} target="_blank" rel="noreferrer"><Github size={16} /> GitHub <ArrowUpRight size={13} /></a><a href="https://www.linkedin.com/in/joyceson-danielraj" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13} /></a></div></div><div className="contact-terminal"><div className="terminal-header"><span>DIRECT LINE</span><span className="signal-status"><i /> SECURE CHANNEL</span></div><ContactForm /></div></div>
      <span className="chapter-label">CHAPTER 06 <span>—</span> THE TRANSMISSION</span>
    </section>

    <footer className="disappearance" id="disappearance"><div className="vanishing-mark" aria-hidden="true"><span /></div><p className="eyebrow">END OF RECORD</p><p className="footer-wordmark">G H O S T</p><p className="footer-whisper">“Some things remain unseen.”</p><div className="footer-bottom"><span>Joyceson Danielraj · {new Date().getFullYear()}</span><nav aria-label="Footer navigation">{chapters.slice(1).map(([number, title, id]) => <a key={id} href={`#${id}`}>{number} {title}</a>)}</nav><div className="footer-contact-links"><a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={12} /></a><a href="https://www.linkedin.com/in/joyceson-danielraj" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={12} /></a><a href={`mailto:${PROFILE.email}`}>Email <ArrowUpRight size={12} /></a></div></div></footer>
  </main>;
}
