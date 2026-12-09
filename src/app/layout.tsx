import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Bebas_Neue } from "next/font/google";
import "./globals.css";
import { PROFILE } from "@/lib/constants";
import { SkinProvider } from "@/components/canvas/SkinProvider";
import { CursorProvider } from "@/components/cursor/CursorProvider";
import { WebCursor } from "@/components/cursor/WebCursor";
import { WebRope } from "@/components/cursor/WebRope";
import { ClickSplatLayer } from "@/components/cursor/ClickSplat";
import { ParticleTrail } from "@/components/cursor/ParticleTrail";
import { SpiderSenseHUD } from "@/components/hud/SpiderSenseHUD";
import { KeyboardShortcuts } from "@/components/hud/KeyboardShortcuts";
import { Loader } from "@/components/hud/Loader";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono  = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "700"],
  display: "swap",
});
const bebas = Bebas_Neue({
  subsets: ["latin"],
  variable: "--font-display",
  weight: "400",
  display: "swap",
});

const SITE_TITLE = "GHOST — Joyceson Danielraj | Full-Stack Developer & Cybersecurity Enthusiast";
const SITE_DESC =
  "GHOST — Digital Apparition portfolio of Joyceson Danielraj, an ECE student exploring full-stack development, cybersecurity, Linux systems, and local AI.";

export const metadata: Metadata = {
  metadataBase: new URL(PROFILE.siteUrl),
  title: SITE_TITLE,
  description: SITE_DESC,
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESC,
    type: "website",
    url: PROFILE.siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESC,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-skin="spectral">
      <body
        className={`${inter.variable} ${mono.variable} ${bebas.variable} font-sans antialiased bg-[#050309] text-[#D8D4E8] overflow-x-hidden`}
      >
        {/* Skin system: reads Zustand skin → sets data-skin attr on html */}
        <SkinProvider />

        {/* Cursor system (desktop only, gracefully degraded on touch) */}
        <CursorProvider>
          <WebCursor />
          <WebRope />
          <ClickSplatLayer />
          <ParticleTrail />
        </CursorProvider>

        {/* Persistent Spider-Sense HUD overlay & Global Keyboard Shortcuts */}
        <SpiderSenseHUD />
        <KeyboardShortcuts />

        {/* Loading screen — shows until drei useProgress hits 100 */}
        <Loader />

        {/* Scanlines overlay */}
        <div className="fixed inset-0 scanlines pointer-events-none z-40 opacity-30" />

        {/* Page content */}
        {children}
      </body>
    </html>
  );
}
