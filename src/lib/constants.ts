// ─────────────────────────────────────────────────────────────
//  WEB-VERSE PORTFOLIO — Single Source of Truth
//  All personal info, projects, skills, education & nav live here.
// ─────────────────────────────────────────────────────────────

export type SectionId =
  | "hero"
  | "origins"
  | "arsenal"
  | "work"
  | "education"
  | "contact";

export type SkinMode = "spectral" | "void" | "obsidian" | "eclipse";

export type FilterId = "all" | "web" | "linux" | "ai" | "security";

// ── Personal Profile ───────────────────────────────────────────
export const PROFILE = {
  name: "Joyceson Danielraj",
  shortName: "JD",
  title: "Full-Stack Developer & Cybersecurity Enthusiast",
  education: "B.E. Electronics and Communication Engineering",
  college: "Kings Engineering College",
  careerDirection: "Security-focused full-stack engineer",
  email: "joycesondanielraj28@gmail.com",
  github: "https://github.com/Joyceson71",
  githubHandle: "Joyceson71",
  siteUrl: "https://portfolio-jodan.vercel.app",
  availability:
    "Open to internships, entry-level opportunities, and open-source collaboration.",
  bio: "I'm an Electronics and Communication Engineering student passionate about full-stack development, cybersecurity, Linux systems, and local AI. I enjoy building practical applications and exploring how software can be made more secure, efficient, and reliable. I'm currently working towards becoming a security-focused full-stack engineer.",
  interests: [
    "Web Development",
    "Web Security",
    "Ethical Hacking",
    "Linux Systems",
    "Local AI",
  ],
} as const;

// ── Themes ─────────────────────────────────────────────────────
export const SKINS: Record<
  SkinMode,
  {
    label: string;
    tag: string;
    primary: string;
    accent: string;
    glow: string;
    bloomTint: string;
    chromaticOffset: number;
  }
> = {
  spectral: {
    label: "Spectral",
    tag: "Violet Apparition",
    primary: "#7C3AED",
    accent: "#A855F7",
    glow: "#7C3AED",
    bloomTint: "#7C3AED",
    chromaticOffset: 0.0006,
  },
  void: {
    label: "Void",
    tag: "Abyssal Mist",
    primary: "#6D28D9",
    accent: "#C084FC",
    glow: "#6D28D9",
    bloomTint: "#6D28D9",
    chromaticOffset: 0.0008,
  },
  obsidian: {
    label: "Obsidian",
    tag: "GhostOS Core",
    primary: "#8B5CF6",
    accent: "#D8D4E8",
    glow: "#8B5CF6",
    bloomTint: "#8B5CF6",
    chromaticOffset: 0.0005,
  },
  eclipse: {
    label: "Eclipse",
    tag: "Pale Silhouette",
    primary: "#A855F7",
    accent: "#6366F1",
    glow: "#A855F7",
    bloomTint: "#A855F7",
    chromaticOffset: 0.0007,
  },
};

// ── Navigation ─────────────────────────────────────────────────
export const NAV_LINKS: { label: string; href: string; section: SectionId }[] = [
  { label: "Origins", href: "#origins", section: "origins" },
  { label: "Arsenal", href: "#arsenal", section: "arsenal" },
  { label: "Work", href: "#work", section: "work" },
  { label: "Education", href: "#education", section: "education" },
  { label: "Contact", href: "#contact", section: "contact" },
];

// ── Hero titles ────────────────────────────────────────────────
export const HERO_TITLES = [
  "FULL-STACK DEVELOPER",
  "CYBERSECURITY ENTHUSIAST",
  "LINUX SYSTEMS BUILDER",
  "LOCAL AI EXPLORER",
  "ECE UNDERGRADUATE",
];

// ── Projects (Verified GitHub Repositories) ────────────────────
export interface ProjectDetail {
  id: number;
  title: string;
  category: "Web Development" | "Linux & Systems" | "AI" | "Security & Learning";
  filter: Exclude<FilterId, "all">;
  kind: "Personal Project" | "Team Project" | "Adaptation" | "Learning Project";
  status?: "In Development" | "Experimental";
  tagline: string;
  desc: string;
  tech: string[];
  demo?: string;
  github: string;
  highlights: string[];
}

export const FILTER_TABS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All Projects" },
  { id: "web", label: "Web Development" },
  { id: "linux", label: "Linux & Systems" },
  { id: "ai", label: "AI" },
  { id: "security", label: "Security & Learning" },
];

export const PROJECTS: ProjectDetail[] = [
  {
    id: 1,
    title: "GhostOS",
    category: "Linux & Systems",
    filter: "linux",
    kind: "Personal Project",
    status: "Experimental",
    tagline: "Arch-Based Linux Distribution & Hyprland Desktop",
    desc: "Personal Arch Linux distribution combining upstream Linux, systemd, Pacman, and ext4 with a lightweight Hyprland desktop, custom branding, system diagnostics, and recovery utilities.",
    tech: ["Arch Linux", "Hyprland", "Python", "Bash", "systemd", "Pacman"],
    github: "https://github.com/Joyceson71/GhostOS",
    highlights: [
      "Custom ISO build pipeline, installer tooling, and package profiles",
      "Cohesive Hyprland desktop configuration with system diagnostics scripts",
      "Recovery-oriented utilities built on standard Arch Linux foundations",
    ],
  },
  {
    id: 2,
    title: "LUNA-AI",
    category: "AI",
    filter: "ai",
    kind: "Adaptation",
    status: "Experimental",
    tagline: "Cross-Platform Voice AI Assistant Adaptation",
    desc: "Personal customization and local optimization of the open-source LUNA 8.4 voice AI assistant (originally by FatihMakes), built on Python and the Gemini Live API for audio streaming and desktop routines.",
    tech: ["Python", "Gemini Live API", "Voice Pipeline", "Cross-Platform"],
    github: "https://github.com/Joyceson71/LUNA-AI",
    highlights: [
      "Reduced local voice pipeline memory usage and response latency",
      "Refined assistant-facing branding and configuration workflows",
      "Cross-platform desktop automation and scheduled routine engine",
    ],
  },
  {
    id: 3,
    title: "Kings LMS",
    category: "Web Development",
    filter: "web",
    kind: "Personal Project",
    tagline: "Campus Learning & Management Platform",
    desc: "Full-stack campus LMS built for Kings Engineering College featuring Supabase authentication, role-based dashboards, QR-based attendance tracking, assignment Kanban boards, and mobile support via Capacitor.",
    tech: ["Next.js 15", "React 19", "TypeScript", "Tailwind CSS v4", "Supabase", "Capacitor"],
    demo: "https://kings-lms.vercel.app/",
    github: "https://github.com/Joyceson71/kings-lms",
    highlights: [
      "Supabase email/password authentication with student, faculty, and admin roles",
      "QR-based attendance tracking, course views, and deadline-sorted assignment boards",
      "Responsive web dashboard paired with Capacitor Android/iOS project configuration",
    ],
  },
  {
    id: 4,
    title: "Quiz Arena",
    category: "Web Development",
    filter: "web",
    kind: "Personal Project",
    tagline: "Interactive Technical Quiz Competition Platform",
    desc: "Full-stack quiz competition web app with real-time leaderboards, anti-cheat guardrails, admin analytics, QR session entry, and Excel/PDF result exports.",
    tech: ["Next.js 15", "TypeScript", "Tailwind CSS", "shadcn/ui", "Supabase", "Recharts"],
    demo: "https://quizarena71.vercel.app/",
    github: "https://github.com/Joyceson71/Quiz-app",
    highlights: [
      "PostgreSQL persistence, auth, and live updates powered by Supabase Realtime",
      "Admin dashboard with Recharts visualizations and SheetJS / jsPDF exports",
      "Anti-cheat enforcement and QR-code participant onboarding",
    ],
  },
  {
    id: 5,
    title: "SmartBiz OS",
    category: "Web Development",
    filter: "web",
    kind: "Personal Project",
    tagline: "3D Business Operations & Intelligence Workspace",
    desc: "Interactive business management platform for MSMEs combining spatial Three.js workspaces, Supabase PostgreSQL with Row Level Security, AI-assisted workflows, and invoice OCR.",
    tech: ["Next.js 15", "React 19", "TypeScript", "Three.js", "Supabase", "Vercel AI SDK"],
    demo: "https://smart-biz-inky.vercel.app/",
    github: "https://github.com/Joyceson71/smart_biz",
    highlights: [
      "Supabase SSR authentication and PostgreSQL Row Level Security policies",
      "AI assistant integration via Vercel AI SDK and OCR.space invoice extraction",
      "Interactive 3D workspace panels built with React Three Fiber and Framer Motion",
    ],
  },
  {
    id: 6,
    title: "HackQuest — Meeting Compiler",
    category: "AI",
    filter: "ai",
    kind: "Team Project",
    tagline: "AWS & AI Meeting Transcript Extraction Pipeline",
    desc: "Serverless pipeline that processes meeting transcripts to extract decisions and action items with human-in-the-loop review, built with Next.js 16 and AWS CDK.",
    tech: ["Next.js 16", "TypeScript", "AWS Lambda", "DynamoDB", "Amazon Bedrock", "AWS CDK"],
    demo: "https://commitlog-hackquest.vercel.app",
    github: "https://github.com/Joyceson71/hackquest",
    highlights: [
      "Event-driven S3 + EventBridge + AWS Lambda pipeline invoking Amazon Bedrock",
      "Human-in-the-loop review interface with transcript evidence highlights",
      "Infrastructure-as-Code defined in TypeScript using AWS CDK",
    ],
  },
  {
    id: 7,
    title: "J-RICE",
    category: "Linux & Systems",
    filter: "linux",
    kind: "Personal Project",
    tagline: "Modular Hyprland Desktop Dotfiles for Kali Linux",
    desc: "HyDE-inspired Hyprland desktop environment configuration tailored for Kali Linux Rolling, featuring multi-theme palettes, Waybar, Kitty, Wofi, and SwayNC.",
    tech: ["Hyprland", "Lua", "Python", "Waybar", "Kitty", "Bash"],
    github: "https://github.com/Joyceson71/jrice",
    highlights: [
      "Automated dependency installation, Nerd Font setup, and symlink deployment scripts",
      "Switchable color themes (HyDE, Cyberpunk, Minimal, Tokyo Night) and accents",
      "Modular config structure preserving existing XFCE sessions intact",
    ],
  },
  {
    id: 8,
    title: "Web Plus Security",
    category: "Security & Learning",
    filter: "security",
    kind: "Learning Project",
    tagline: "Web Development & Security Fundamentals Labs",
    desc: "Progressive hands-on learning repository exploring core web development concepts alongside web security fundamentals.",
    tech: ["JavaScript", "HTML", "CSS", "Web Security"],
    github: "https://github.com/Joyceson71/web_plus_security",
    highlights: [
      "Structured daily exercises covering frontend and web security basics",
      "Foundation for security-minded full-stack engineering practices",
    ],
  },
  {
    id: 9,
    title: "GHOST Portfolio",
    category: "Web Development",
    filter: "web",
    kind: "Personal Project",
    tagline: "GhostOS-Inspired Digital Apparition Portfolio",
    desc: "Interactive developer portfolio built with Next.js 16 App Router, React Three Fiber procedural apparition geometry, spectral cursor trails, theme switching, and a simulated GhostOS terminal.",
    tech: ["Next.js 16", "React 19", "TypeScript", "Three.js", "R3F", "Tailwind CSS v4"],
    demo: "https://portfolio-jodan.vercel.app/",
    github: "https://github.com/Joyceson71/Portfolio",
    highlights: [
      "Scroll-driven 3D camera rig, procedural apparition silhouette, and volumetric-style fog",
      "Spectral cursor trail, hover light reveal, and optional Web Audio feedback",
      "Multi-theme spectral CSS tokens with keyboard shortcuts and reduced-motion fallbacks",
    ],
  },
];

// ── Skills (Categorized Technologies — No Arbitrary Percentages) ─
export type SkillCluster = "web" | "security" | "ai" | "creative";

export interface SkillItem {
  name: string;
  cluster: SkillCluster;
  color: string;
}

export interface SkillCategory {
  id: SkillCluster;
  label: string;
  items: SkillItem[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "web",
    label: "Web & Full-Stack",
    items: [
      { name: "Next.js (App Router)", cluster: "web", color: "#61dafb" },
      { name: "React 19", cluster: "web", color: "#38bdf8" },
      { name: "TypeScript", cluster: "web", color: "#3178c6" },
      { name: "Tailwind CSS v4", cluster: "web", color: "#38bdf8" },
      { name: "Node.js", cluster: "web", color: "#6cc24a" },
      { name: "Supabase & PostgreSQL", cluster: "web", color: "#3ecf8e" },
      { name: "REST APIs & Realtime", cluster: "web", color: "#eab308" },
    ],
  },
  {
    id: "security",
    label: "Security & Linux Systems",
    items: [
      { name: "Arch Linux & Kali Linux", cluster: "security", color: "#1793d1" },
      { name: "Hyprland & Wayland", cluster: "security", color: "#66d9e8" },
      { name: "Bash & systemd", cluster: "security", color: "#6cc24a" },
      { name: "Web Security Fundamentals", cluster: "security", color: "#CC0000" },
      { name: "Auth, RLS & Input Validation", cluster: "security", color: "#a855f7" },
      { name: "Git & GitHub Workflows", cluster: "security", color: "#f05032" },
    ],
  },
  {
    id: "ai",
    label: "AI & Cloud",
    items: [
      { name: "Python", cluster: "ai", color: "#eab308" },
      { name: "Local AI & Voice Pipelines", cluster: "ai", color: "#a855f7" },
      { name: "Gemini Live & OpenAI APIs", cluster: "ai", color: "#38bdf8" },
      { name: "Vercel AI SDK", cluster: "ai", color: "#61dafb" },
      { name: "AWS Lambda, DynamoDB & CDK", cluster: "ai", color: "#ff8800" },
    ],
  },
  {
    id: "creative",
    label: "3D & Interactive UI",
    items: [
      { name: "Three.js & React Three Fiber", cluster: "creative", color: "#CC0000" },
      { name: "WebGL & Post-Processing", cluster: "creative", color: "#9900ff" },
      { name: "Framer Motion", cluster: "creative", color: "#ff0080" },
      { name: "Canvas2D & Verlet Physics", cluster: "creative", color: "#0047FF" },
      { name: "shadcn/ui & Accessibility", cluster: "creative", color: "#3ecf8e" },
    ],
  },
];

export const SKILLS: SkillItem[] = SKILL_CATEGORIES.flatMap((c) => c.items);

// ── Tech Marquee ───────────────────────────────────────────────
export const TECH_STACK_ROW1 = [
  "Next.js", "React 19", "TypeScript", "Tailwind CSS v4", "Supabase",
  "PostgreSQL", "Node.js", "Python", "Arch Linux", "Kali Linux",
];
export const TECH_STACK_ROW2 = [
  "Hyprland", "Three.js", "R3F", "Web Security", "Local AI",
  "AWS Lambda", "Framer Motion", "Zustand", "Git", "Bash",
];

// ── Education & Verified Achievements ──────────────────────────
export interface EducationEntry {
  id: string;
  title: string;
  institution: string;
  type: "degree" | "focus" | "opensource";
  description: string;
  topics: string[];
}

export const EDUCATION: EducationEntry[] = [
  {
    id: "ece-degree",
    title: "B.E. in Electronics and Communication Engineering",
    institution: "Kings Engineering College",
    type: "degree",
    description:
      "Undergraduate engineering studies combining electronics, signals, and computer systems with hands-on software engineering, Linux customization, and web security.",
    topics: [
      "Electronics & Communication",
      "Computer Architecture",
      "Digital Systems",
      "Software Engineering",
    ],
  },
  {
    id: "security-focus",
    title: "Web Security & Ethical Hacking Exploration",
    institution: "Self-Directed Labs & Projects",
    type: "focus",
    description:
      "Practicing defensive web engineering—input validation, header injection prevention, Row Level Security (RLS), and secure API design—alongside Kali Linux and security labs.",
    topics: [
      "Web Security",
      "Ethical Hacking",
      "Row Level Security",
      "Secure API Design",
    ],
  },
  {
    id: "linux-ai-systems",
    title: "Linux Systems, Custom Distributions & Local AI",
    institution: "Open-Source Repositories",
    type: "opensource",
    description:
      "Building and maintaining GhostOS (Arch-based Hyprland distribution), J-RICE dotfiles for Kali Linux, and experimenting with cross-platform local/voice AI pipelines.",
    topics: [
      "Arch Linux",
      "Hyprland / Wayland",
      "Local AI Pipelines",
      "Open-Source Collaboration",
    ],
  },
];

// ── Cluster positions for StackGraph (local 3D coords) ─────────
export const CLUSTER_CENTERS: Record<SkillCluster, [number, number, number]> = {
  web: [-3, 2, 0],
  creative: [3, 2, 0],
  ai: [-3, -2, 0],
  security: [3, -2, 0],
};
