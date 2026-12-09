# Joyceson Danielraj — Portfolio

Portfolio website for **Joyceson Danielraj**, an Electronics and Communication Engineering student at **Kings Engineering College** exploring full-stack web development, cybersecurity, Linux systems, and local AI.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Three.js / React Three Fiber**, featuring a Spider-Verse / Web-Verse visual theme with suit-based CSS theming, keyboard shortcuts, an interactive terminal, and graceful fallbacks for reduced-motion or non-WebGL environments.

## Featured Projects

- **GhostOS** *(Experimental)* — Arch Linux-based personal distribution with Hyprland desktop and recovery utilities
- **LUNA-AI** *(Experimental Adaptation)* — Cross-platform voice AI assistant with local voice pipeline memory/latency optimizations
- **Kings LMS** — Full-stack Campus Learning & Management System (`https://kings-lms.vercel.app/`)
- **Quiz Arena** — Technical quiz competition platform with Supabase Realtime (`https://quizarena71.vercel.app/`)
- **SmartBiz OS** — 3D business operations workspace (`https://smart-biz-inky.vercel.app/`)
- **HackQuest — Meeting Compiler** *(Team Project)* — AWS Lambda, DynamoDB, Bedrock & Next.js meeting extraction pipeline (`https://commitlog-hackquest.vercel.app`)
- **J-RICE** — Modular Hyprland desktop dotfiles for Kali Linux Rolling
- **Web Plus Security** *(Learning Project)* — Web development and security fundamentals labs
- **Web-Verse Portfolio** — This Next.js 16 + React Three Fiber portfolio (`https://portfolio-jodan.vercel.app/`)

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

```bash
git clone https://github.com/Joyceson71/Portfolio.git
cd Portfolio
npm ci
```

### Environment Variables (Contact API)

The `/api/contact` route uses Nodemailer with server-only SMTP environment variables. Copy `.env.example` to `.env.local` and configure your SMTP credentials:

```bash
cp .env.example .env.local
```

Variables in `.env.example`:

- `SMTP_HOST` — SMTP server hostname (e.g., `smtp.gmail.com`)
- `SMTP_PORT` — SMTP port (`587` for STARTTLS or `465` for implicit TLS)
- `SMTP_USER` — SMTP account username
- `SMTP_PASS` — SMTP password or app-specific password
- `SMTP_FROM` *(optional)* — Custom sender email address
- `CONTACT_RECIPIENT_EMAIL` *(optional)* — Overrides default recipient (`joycesondanielraj28@gmail.com`)

If SMTP credentials are not configured, `/api/contact` returns HTTP `503` without logging personal data or falsely reporting delivery.

### Development & Validation Commands

```bash
npm run dev          # Start development server
npm run lint         # Run ESLint
npx tsc --noEmit     # Run TypeScript type check
npm run build        # Production build
```

## Deployment

Deploy directly to **Vercel** or any Node.js hosting platform supporting Next.js 16 App Router. Configure the `SMTP_*` environment variables in your hosting provider's project settings for the contact form to deliver emails.

## Contact

- **Email:** [joycesondanielraj28@gmail.com](mailto:joycesondanielraj28@gmail.com)
- **GitHub:** [github.com/Joyceson71](https://github.com/Joyceson71)
