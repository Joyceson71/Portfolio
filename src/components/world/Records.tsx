"use client";
import Link from "next/link";
import { useState } from "react";
import { PROJECTS, PROFILE, SKILL_CATEGORIES } from "@/lib/constants";
import ContactForm from "../ContactForm";
export const release =
  "https://github.com/Joyceson71/GhostOS/releases/tag/v0.5.1-alpha";
export function Record({ id, node = 0 }: { id: number; node?: number }) {
  const p = PROJECTS.find((p) => p.id === id)!;
  const [layer, setLayer] = useState(node % (id === 2 ? 6 : 3));
  const [cmd, setCmd] = useState(""),
    [answer, setAnswer] = useState("");
  const layers =
    id === 1
      ? [
          ["Base", "Upstream Linux, systemd and Pacman on Arch Linux."],
          [
            "Desktop",
            "Hyprland runs the Wayland desktop with Waybar, Rofi and Kitty.",
          ],
          [
            "ISO",
            "0.5.1 Alpha is the published split ISO with signed checksum manifests. 0.5.2 Alpha is in development.",
          ],
        ]
      : id === 2
        ? [
            ["Voice", "Gemini Live streams audio to a remote service."],
            [
              "Models",
              "The optional provider pipeline supports local endpoints such as Ollama and LM Studio. Privacy depends on the selected speech, model and voice providers.",
            ],
            [
              "Routines",
              "The upstream LUNA 8.4 project documents scheduled routines and checkpointed background tasks.",
            ],
            [
              "Memory",
              "A local search retrieves stored context for the assistant.",
            ],
            [
              "Tools",
              "The upstream desktop assistant routes requests to actions and plugins, with confirmation gates for sensitive operations.",
            ],
            [
              "Privacy",
              "Speech, model and voice providers may process data remotely. This exhibit is an offline diagram.",
            ],
          ]
        : id === 4
          ? [
              ["Entry", "Participants join a quiz session through a QR code."],
              [
                "Session",
                "Supabase Realtime updates the leaderboard during the competition.",
              ],
              [
                "Results",
                "Administrators can export results as spreadsheets and PDFs.",
              ],
            ]
          : id === 5
            ? [
                [
                  "Invoice",
                  "The invoice workflow accepts documents for extraction.",
                ],
                ["OCR", "OCR.space extracts invoice text."],
                [
                  "Workspace",
                  "Supabase provides persistence with row-level access policies.",
                ],
              ]
            : null;
  return (
    <article className="record">
      <span className="kicker">
        {p.category} / {p.status || p.kind}
      </span>
      <h2>{p.title}</h2>
      <p>
        {id === 2
          ? "An experimental personal adaptation of FatihMakes’ LUNA 8.4 voice assistant."
          : p.desc}
      </p>
      {layers ? (
        <>
          <div className="layer-tabs">
            {layers.map(([n], j) => (
              <button
                aria-pressed={j === layer}
                key={n}
                onClick={() => setLayer(j)}
              >
                {n}
              </button>
            ))}
          </div>
          <p aria-live="polite">{layers[layer][1]}</p>
        </>
      ) : (
        <ul>
          {p.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      )}
      {id === 1 && (
        <form
          className="terminal"
          onSubmit={(e) => {
            e.preventDefault();
            const info: Record<string, string> = {
              base: layers![0][1],
              desktop: layers![1][1],
              release: layers![2][1],
              kernel:
                "Upstream Linux on Arch. The published ISO does not ship an independent kernel.",
              help: "Commands: base, kernel, desktop, release, help",
            };
            setAnswer(info[cmd.trim().toLowerCase()] || info.help);
            setCmd("");
          }}
        >
          <label>
            GhostOS terminal · simulation
            <input
              value={cmd}
              onChange={(e) => setCmd(e.target.value)}
              placeholder="Type base, desktop or release"
            />
          </label>
          <button>Read</button>
          <output aria-live="polite">{answer}</output>
        </form>
      )}
      <p className="tech">{p.tech.join("  ·  ")}</p>
      <div className="outlinks">
        <a href={p.github}>Repository ↗</a>
        {p.demo && <a href={p.demo}>Live site ↗</a>}
        {id === 1 && <a href={release}>Alpha release ↗</a>}
      </div>
    </article>
  );
}
export function Portfolio() {
  const [search, setSearch] = useState("");
  const found = PROJECTS.filter((p) =>
    (p.title + " " + p.tech.join(" "))
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <main className="index-page">
      <nav>
        <Link href="/">← Enter world</Link>
        <a href="#projects">Projects</a>
        <a href="#skills">Skills</a>
        <a href="#contact">Contact</a>
      </nav>
      <header id="about">
        <span className="kicker">GHOST / Quick portfolio</span>
        <h1>{PROFILE.name}</h1>
        <p>{PROFILE.title}</p>
        <p id="education">
          Electronics and Communication Engineering student at Kings Engineering
          College. I build web applications and explore Linux systems,
          cybersecurity and local AI.
        </p>
      </header>
      <section id="projects">
        <h2>Project index</h2>
        <label>
          Find a project or technology
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        {found.map((p) => (
          <details key={p.id}>
            <summary>
              {p.title}
              <span>＋</span>
            </summary>
            <Record id={p.id} />
          </details>
        ))}
        {!found.length && <p>No matching projects.</p>}
      </section>
      <section id="skills">
        <h2>Skills</h2>
        {SKILL_CATEGORIES.map((s) => (
          <p key={s.id}>
            <strong>{s.label}</strong>
            <br />
            {s.items.map((i) => i.name).join(" · ")}
          </p>
        ))}
      </section>
      <section id="contact">
        <h2>Establish contact</h2>
        <p>
          <a href={"mailto:" + PROFILE.email}>{PROFILE.email}</a>
        </p>
        <div className="outlinks">
          <a href={PROFILE.github}>GitHub ↗</a>
          <a href="https://www.linkedin.com/in/joyceson-danielraj">
            LinkedIn ↗
          </a>
        </div>
        <ContactForm />
      </section>
    </main>
  );
}
