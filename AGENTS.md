# AGENTS.md

This is a Next.js 16 App Router project with React 19. Key differences from Next.js 13-15:
- No more experimental turbopack flag; it is stable and on by default
- Server Actions use "use server" directive, not the old experimental flag
- Metadata API: use generateMetadata() or the metadata export, not next/head
- Images: next/image is required; no raw <img> tags (lint rule enforced)
- Fonts: use next/font, not Google Fonts link tags
- Client components that use hooks or browser APIs must have "use client" at the top
- Do NOT read node_modules for docs — follow CLAUDE.md conventions instead

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
