# Joyceson Danielraj — GHOST Portfolio

Explore an abandoned station containing Joyceson Danielraj’s project exhibits. Choose **Explore world** for WASD or arrow-key movement and drag to look. Click an artifact or press E nearby. **Guided tour** and the world index (M) travel between rooms. R shifts reality. The cracked concourse mirror reveals the projection booth. World settings control rendering quality, temporal echoes and session reset.

[Quick Portfolio](/portfolio) is also available directly at the site path `/portfolio`. It contains searchable project records, education, skills and contact information. Reduced-motion and WebGL failure fallbacks use this route.

The GhostOS chamber uses the project’s [original GRUB emblem](https://github.com/Joyceson71/GhostOS/blob/5aebe843f95612086587b429874417cc05ba6e03/branding/grub/obsidian/celestial-emblem.png). All other station and character geometry is procedural.

## Featured work

- **GhostOS** — Experimental Arch-based Linux distribution with a Hyprland desktop. [Repository](https://github.com/Joyceson71/GhostOS) · [0.5.1 Alpha release](https://github.com/Joyceson71/GhostOS/releases/tag/v0.5.1-alpha)
- **LUNA-AI** — Experimental adaptation of LUNA 8.4, documenting Gemini Live and local model providers. [Repository](https://github.com/Joyceson71/LUNA-AI)
- **Kings LMS** — Campus learning and management platform. [Repository](https://github.com/Joyceson71/kings-lms) · [Live site](https://kings-lms.vercel.app/)
- **Quiz App** — Technical quiz competition platform. [Repository](https://github.com/Joyceson71/Quiz-app) · [Live site](https://quizarena71.vercel.app/)
- **SmartBiz OS** — Business operations workspace. [Repository](https://github.com/Joyceson71/smart_biz) · [Live site](https://smart-biz-inky.vercel.app/)
- **HackQuest — Meeting Compiler** — Team-built meeting transcript pipeline. [Repository](https://github.com/Joyceson71/hackquest) · [Live site](https://commitlog-hackquest.vercel.app/)
- **J-RICE** — Hyprland dotfiles for Kali Linux. [Repository](https://github.com/Joyceson71/jrice)
- **Web Plus Security** — Web development and security learning exercises. [Repository](https://github.com/Joyceson71/web_plus_security)
- **GHOST Portfolio** — This portfolio reconstruction. [Repository](https://github.com/Joyceson71/Portfolio) · [Live site](https://portfolio-jodan.vercel.app/)

## Run locally

Requirements: Node.js 20.9+ and npm.

```sh
npm ci
npm run dev
```

## Contact delivery

The contact form posts to `/api/contact` and uses Nodemailer. Copy `.env.example` to `.env.local` and configure the server-only SMTP variables. Without valid SMTP credentials the endpoint returns HTTP 503 and the form offers the direct email address instead.

- `SMTP_HOST` — SMTP server hostname (defaults to `smtp.gmail.com`)
- `SMTP_PORT` — SMTP port (`587` for STARTTLS or `465` for implicit TLS)
- `SMTP_USER` and `SMTP_PASS` — SMTP credentials
- `SMTP_FROM` — Optional sender override
- `CONTACT_RECIPIENT_EMAIL` — Optional recipient override (defaults to `joycesondanielraj28@gmail.com`)

## Validation

```sh
npm run lint
npx tsc --noEmit
npm run build
git diff --check
```
