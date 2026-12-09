import type { Metadata } from "next";
import { Bebas_Neue, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { PROFILE } from "@/lib/constants";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["400", "500", "700"], display: "swap" });
const display = Bebas_Neue({ subsets: ["latin"], variable: "--font-display", weight: "400", display: "swap" });

const title = "GHOST — Joyceson Danielraj | Full-Stack Developer & Cybersecurity Enthusiast";
const description = "An atmospheric chapter-based portfolio by Joyceson Danielraj, exploring full-stack development, cybersecurity, Linux systems, and local AI.";

export const metadata: Metadata = {
  metadataBase: new URL(PROFILE.siteUrl),
  title,
  description,
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }], shortcut: "/favicon.svg", apple: "/favicon.svg" },
  openGraph: { title, description, type: "website", url: PROFILE.siteUrl },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${inter.variable} ${mono.variable} ${display.variable}`}>{children}</body></html>;
}
