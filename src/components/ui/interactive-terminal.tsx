"use client";

import { useState, useRef, useEffect } from "react";
import { Terminal, CornerDownLeft } from "lucide-react";
import { spiderAudio } from "@/lib/spider-audio";
import { useStore } from "@/lib/store";
import {
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
  SKINS,
  type SkinMode,
} from "@/lib/constants";

interface CommandOutput {
  command: string;
  output: string | React.ReactNode;
}

const HELP_TEXT = `Available Directives:
  • help         - List available commands
  • whoami       - Current user & role
  • about        - Biography & focus
  • projects     - Verified repositories
  • ghostos      - Inspect GhostOS details
  • luna         - Inspect LUNA-AI details
  • skills       - Categorized technologies
  • contact      - Direct email
  • github       - GitHub profile link
  • theme <name> - Switch theme (spectral, void, obsidian, eclipse)
  • clear        - Clear terminal buffer`;

export function InteractiveTerminal() {
  const sfxEnabled = useStore((s) => s.sfxEnabled);
  const skin = useStore((s) => s.skin);
  const setSkin = useStore((s) => s.setSkin);

  const [history, setHistory] = useState<CommandOutput[]>([
    {
      command: "init",
      output: (
        <div className="space-y-1 text-[#D8D4E8]/85">
          <p
            className="font-bold"
            style={{ color: "var(--skin-accent, #A855F7)" }}
          >
            GHOST // DIGITAL APPARITION CONSOLE
          </p>
          <p className="text-[#8B829C] text-xs">
            Simulated GhostOS shell. Type{" "}
            <span className="text-[#D8D4E8] font-semibold">help</span> to list
            directives.
          </p>
        </div>
      ),
    },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const rawInput = input.trim();
    if (!rawInput) return;

    const parts = rawInput.toLowerCase().split(/\s+/);
    const cmd = parts[0];
    const arg = parts[1];

    if (sfxEnabled) spiderAudio.playBlip(680, 0.05);

    let result: React.ReactNode = "";

    switch (cmd) {
      case "help":
        result = (
          <pre className="font-mono text-xs text-[#D8D4E8]/80 whitespace-pre-wrap">
            {HELP_TEXT}
          </pre>
        );
        break;

      case "whoami":
        result = (
          <p className="text-xs text-[#D8D4E8]">
            {PROFILE.name} — {PROFILE.title} ({PROFILE.college})
          </p>
        );
        break;

      case "about":
      case "bio":
        result = (
          <div className="text-xs text-[#D8D4E8]/85 leading-relaxed space-y-1">
            <p>{PROFILE.bio}</p>
            <p className="text-[#8B829C]">{PROFILE.availability}</p>
          </div>
        );
        break;

      case "projects":
        result = (
          <div className="text-xs space-y-1 text-[#D8D4E8]/85">
            {PROJECTS.map((proj) => (
              <p key={proj.id}>
                {proj.id}.{" "}
                <span
                  className="font-semibold"
                  style={{ color: "var(--skin-accent, #A855F7)" }}
                >
                  {proj.title}
                </span>{" "}
                — {proj.tagline}
                {proj.status ? ` (${proj.status})` : ""}
              </p>
            ))}
          </div>
        );
        break;

      case "ghostos": {
        const ghost = PROJECTS.find((p) => p.title === "GhostOS");
        result = ghost ? (
          <div className="text-xs space-y-1 text-[#D8D4E8]/85">
            <p className="font-bold text-[#A855F7]">
              {ghost.title} ({ghost.status})
            </p>
            <p>{ghost.desc}</p>
            <p className="text-[#8B829C]">Stack: {ghost.tech.join(", ")}</p>
            <a
              href={ghost.github}
              target="_blank"
              rel="noreferrer"
              className="underline text-[#A855F7]"
            >
              {ghost.github}
            </a>
          </div>
        ) : null;
        break;
      }

      case "luna": {
        const luna = PROJECTS.find((p) => p.title === "LUNA-AI");
        result = luna ? (
          <div className="text-xs space-y-1 text-[#D8D4E8]/85">
            <p className="font-bold text-[#A855F7]">
              {luna.title} ({luna.status})
            </p>
            <p>{luna.desc}</p>
            <p className="text-[#8B829C]">Stack: {luna.tech.join(", ")}</p>
            <a
              href={luna.github}
              target="_blank"
              rel="noreferrer"
              className="underline text-[#A855F7]"
            >
              {luna.github}
            </a>
          </div>
        ) : null;
        break;
      }

      case "skills":
        result = (
          <div className="text-xs space-y-1.5 text-[#D8D4E8]/85">
            {SKILL_CATEGORIES.map((cat) => (
              <p key={cat.id}>
                <span
                  className="font-semibold"
                  style={{ color: "var(--skin-accent, #A855F7)" }}
                >
                  {cat.label}:
                </span>{" "}
                {cat.items.map((item) => item.name).join(", ")}
              </p>
            ))}
          </div>
        );
        break;

      case "theme":
      case "suit": {
        const validThemes: SkinMode[] = [
          "spectral",
          "void",
          "obsidian",
          "eclipse",
        ];
        if (arg && validThemes.includes(arg as SkinMode)) {
          setSkin(arg as SkinMode);
          result = (
            <p className="text-xs text-[#A855F7]">
              Theme switched to <span className="uppercase font-bold">{arg}</span>{" "}
              ({SKINS[arg as SkinMode].tag}).
            </p>
          );
        } else {
          result = (
            <p className="text-xs text-[#8B829C]">
              Active theme: <span className="text-[#D8D4E8]">{skin}</span>. Usage:
              theme &lt;spectral | void | obsidian | eclipse&gt;
            </p>
          );
        }
        break;
      }

      case "github":
        result = (
          <p className="text-xs text-[#D8D4E8]">
            GitHub:{" "}
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="underline text-[#A855F7]"
            >
              {PROFILE.github}
            </a>
          </p>
        );
        break;

      case "contact":
        result = (
          <p className="text-xs text-[#D8D4E8]">
            Email:{" "}
            <a
              href={`mailto:${PROFILE.email}`}
              className="underline text-[#A855F7]"
            >
              {PROFILE.email}
            </a>
          </p>
        );
        break;

      case "clear":
        setHistory([]);
        setInput("");
        return;

      default:
        result = (
          <p className="text-xs text-[#8B829C] font-mono">
            Command not found: &quot;{rawInput}&quot;. Type{" "}
            <span className="text-[#A855F7]">help</span> for available directives.
          </p>
        );
        break;
    }

    setHistory((prev) => [...prev, { command: rawInput, output: result }]);
    setInput("");
  };

  return (
    <div className="web-panel rounded-md overflow-hidden border border-[#29203B] shadow-2xl">
      {/* Terminal Titlebar */}
      <div className="bg-[#0D0816] px-4 py-3 border-b border-[#29203B] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#7C3AED]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#29203B]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#29203B]" />
          <span className="font-mono text-xs text-[#8B829C] ml-2">
            ghost@void — tty1
          </span>
        </div>
        <div className="flex items-center gap-2 text-[#8B829C] font-mono text-[10px]">
          <Terminal className="w-3 h-3 text-[#7C3AED]" />
          <span>GHOST TERMINAL</span>
        </div>
      </div>

      {/* Terminal Body */}
      <div className="p-4 md:p-6 font-mono text-xs min-h-[200px] max-h-[300px] overflow-y-auto space-y-4 bg-[#050309]/90">
        {history.map((item, i) => (
          <div key={i} className="space-y-1">
            <div className="flex items-center gap-2 text-[#8B829C]">
              <span className="font-bold text-[#7C3AED]">ghost@void:~$</span>
              <span className="text-[#D8D4E8]">{item.command}</span>
            </div>
            <div className="pl-4">{item.output}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Command prompt input */}
      <form
        onSubmit={handleCommand}
        className="bg-[#0D0816] border-t border-[#29203B] px-4 py-2.5 flex items-center gap-2"
      >
        <label htmlFor="terminal-input" className="sr-only">
          Terminal command input
        </label>
        <span className="font-mono text-xs font-bold shrink-0 text-[#7C3AED]">
          ghost@void:~$
        </span>
        <input
          id="terminal-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="type 'help', 'ghostos', 'luna', 'projects'..."
          className="flex-1 bg-transparent text-xs text-[#D8D4E8] font-mono outline-none placeholder:text-[#8B829C]/50"
        />
        <button
          type="submit"
          aria-label="Submit command"
          className="text-[#8B829C] hover:text-[#D8D4E8] transition-colors p-1 cursor-pointer"
        >
          <CornerDownLeft className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
