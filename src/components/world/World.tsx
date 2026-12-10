"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  ArrowRight,
  AudioLines,
  Compass,
  Eye,
  Fingerprint,
  Layers2,
  Map as MapIcon,
  Settings2,
  X,
  ChevronRight,
  Footprints,
} from "lucide-react";
import { PROJECTS } from "@/lib/constants";
import { rooms, type Quality } from "./plan";
import type { Input, Output } from "./Engine";
import { Record } from "./Records";
const Engine = dynamic(() => import("./Engine"), { ssr: false });
class Boundary extends Component<
  { children: ReactNode; fail: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
type Panel = "map" | "settings" | "record" | null;
export default function World() {
  const [mode, setMode] = useState<Input["mode"]>("arrival"),
    [panel, setPanel] = useState<Panel>(null);
  const [spectral, setSpectral] = useState(false),
    [echoes, setEchoes] = useState(true),
    [quality, setQuality] = useState<Quality>("MEDIUM");
  const [destination, setDest] = useState(0),
    [trip, setTrip] = useState(0),
    [skip, setSkip] = useState(0),
    [guide, setGuide] = useState(0),
    [reset, setReset] = useState(0);
  const [record, setRecord] = useState(1),
    [node, setNode] = useState(0),
    [mirrorSeen, setMirrorSeen] = useState(false);
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false),
    [reduced, setReduced] = useState(false);
  const [metrics, setMetrics] = useState<Output>({
    room: 0,
    state: "DORMANT",
    fps: 0,
    triangles: 0,
    atMirror: false,
    moving: false,
  });
  const [interactions, setInteractions] = useState(0);
  const router = useRouter();
  const [visited, setVisited] = useState(new Set<number>()),
    [viewed, setViewed] = useState(new Set<number>()),
    pad = useMemo(() => ({ x: 0, z: 0 }), []);
  const dialog = useRef<HTMLDialogElement>(null);
  const go = useCallback(
    (id: number) => {
      setMode("tour");
      setDest(id);
      setTrip((n) => n + 1);
      setPanel(null);
      if (reduced) setSkip((n) => n + 1);
    },
    [reduced],
  );
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(mq.matches);
      if (mq.matches) window.location.replace("/portfolio");
    };
    // Mount even when a background preview throttles animation frames.
    const startup = window.setTimeout(() => {
      update();
      // Start conservatively; visitors can raise quality in World settings.
      // High DPR plus the reflective scene is costly on many laptops.
      setQuality(innerWidth < 900 ? "LOW" : "MEDIUM");
      setReady(true);
    }, 0);
    mq.addEventListener("change", update);

    return () => {
      window.clearTimeout(startup);
      mq.removeEventListener("change", update);
    };
  }, []);
  useEffect(() => {
    if (panel && !dialog.current?.open) dialog.current?.showModal();
    else if (!panel) dialog.current?.close();
  }, [panel]);
  const shift = useCallback(() => {
    setSpectral((v) => !v);
    setInteractions((n) => n + 1);
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        panel ||
        (e.target instanceof HTMLElement &&
          e.target.closest("input,textarea,select"))
      )
        return;
      if (e.code === "KeyR") {
        shift();
      }
      if (e.code === "KeyM") setPanel("map");
      if (e.key === "Escape") {
        go(0);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [panel, shift, go]);
  const fail = useCallback(() => {
    setFailed(true);
    window.location.replace("/portfolio");
  }, []);
  const degrade = useCallback(
    () =>
      setQuality((q) =>
        q === "ULTRA" ? "HIGH" : q === "HIGH" ? "MEDIUM" : "LOW",
      ),
    [],
  );
  const report = useCallback((o: Output) => {
    setVisited((prev) => (prev.has(o.room) ? prev : new Set(prev).add(o.room)));
    setMetrics(o);
  }, []);
  const inspect = useCallback((id: number, n = 0) => {
    if (id === 0) return;
    const project = id === 6 ? Math.min(9, 6 + n) : id;
    setNode(n);
    setRecord(project);
    setViewed((prev) => new Set(prev).add(project));
    setPanel("record");
    setInteractions((k) => k + 1);
  }, []);
  const mirror = useCallback(() => {
    setMirrorSeen(true);
    shift();
  }, [shift]);
  const input: Input = {
    mode,
    spectral,
    echoes,
    quality,
    destination,
    trip,
    skip,
    guide,
    reset,
    paused: !!panel,
    pad,
    visited,
  };
  const room = rooms[metrics.room] || rooms[0],
    arrival = mode === "arrival";
  return (
    <main
      className={
        "world-shell " +
        (arrival ? "arrival " : "") +
        (spectral ? "shifted" : "")
      }
    >
      <div className="scene-frame" aria-label="Interactive abandoned station">
        {ready && !failed && (
          <Boundary fail={fail}>
            <Engine
              input={input}
              fail={fail}
              report={report}
              inspect={inspect}
              mirror={mirror}
              degrade={degrade}
            />
          </Boundary>
        )}
      </div>
      <div className="film" />
      <div className="scrim" />
      <header className="mast">
        <Link className="brand" href="/" aria-label="Ghost entrance">
          <Fingerprint />
          <b>GHOST</b>
          <span>FIELD ARCHIVE</span>
        </Link>
        <div className="mast-actions">
          <a href="/portfolio">
            Quick portfolio <ArrowUpRight />
          </a>
          <button
            className="icon"
            aria-label="World settings"
            onClick={() => setPanel("settings")}
          >
            <Settings2 />
          </button>
        </div>
      </header>
      <div className="topline">
        <span className="statusdot" />{" "}
        {failed ? "ENVIRONMENT UNAVAILABLE" : metrics.triangles > 0 ? "ENVIRONMENT LIVE" : "ENVIRONMENT LOADING"}
        <i /> VOLUME 01
      </div>
      {arrival ? (
        <div className="intro">
          <div className="eyeline">
            <span /> AN INTERACTIVE PORTFOLIO
          </div>
          <h1>
            The Unseen
            <br />
            <em>World.</em>
          </h1>
          <p className="byline">
            Joyceson Danielraj <span>/</span> Developer &amp; systems explorer
          </p>
          <div className="launch">
            <button className="primary" onClick={() => setMode("walk")}>
              <Compass />
              Explore world <ArrowRight />
            </button>
            <button className="secondary" onClick={() => go(1)}>
              Guided tour <ChevronRight />
            </button>
          </div>
        </div>
      ) : (
        <div className="location">
          <span className="kicker">
            {mode === "walk" ? "FREE EXPLORATION" : "GUIDED VISIT"}
          </span>
          <h1>{room.name}</h1>
          <div className="walk-actions">
            {metrics.moving ? (
              <button onClick={() => setSkip((n) => n + 1)}>
                Skip travel →
              </button>
            ) : (
              metrics.room > 0 && (
                <button onClick={() => inspect(metrics.room)}>
                  Inspect exhibit →
                </button>
              )
            )}
            {mode === "tour" && (
              <button
                onClick={() => go(destination >= 6 ? 0 : destination + 1)}
              >
                Next room →
              </button>
            )}
            <button onClick={() => (mode === "walk" ? go(0) : setMode("walk"))}>
              {mode === "walk" ? "Return to concourse" : "Walk freely"}
            </button>
            {metrics.atMirror && (
              <button onClick={mirror}>Inspect cracked mirror</button>
            )}
          </div>
        </div>
      )}
      <aside className="sector">
        <div className="sector-label">
          SECTOR {String(metrics.room).padStart(2, "0")}
          <span> / 07</span>
        </div>
        <svg viewBox="0 0 140 65" aria-hidden="true">
          <path
            d="M9 33H130M19 29V37M126 29V37"
            fill="none"
            stroke="currentColor"
          />
          {[0, 1, 2].map((n) => (
            <g key={n} fill="none" stroke="currentColor">
              <path d={`M${40 + n * 31} 33v-18h16v12h-12m-4 6v18h16V39h-12`} />
            </g>
          ))}
          <circle
            cx={
              metrics.room ? 42 + Math.floor((metrics.room - 1) / 2) * 31 : 19
            }
            cy={metrics.room ? (metrics.room % 2 ? 16 : 50) : 33}
            r="3"
            fill="#e3bc82"
          />
        </svg>
        <span>{room.name}</span>
      </aside>
      <footer className="world-bar">
        <button onClick={shift} aria-pressed={spectral}>
          <Layers2 />
          <span>{spectral ? "Spectral" : "Physical"} reality</span>
          <kbd>R</kbd>
        </button>
        <div className="walk-hint">
          {arrival
            ? "DRAG TO LOOK IN EXPLORATION"
            : mode === "walk"
              ? "WASD / ARROWS · DRAG OR Q/T TO LOOK · E TO INSPECT"
              : "GUIDED CAMERA"}{" "}
        </div>
        <button onClick={() => setPanel("map")}>
          <MapIcon />
          World index <kbd>M</kbd>
        </button>
      </footer>
      {mode === "walk" && (
        <div className="touchpad">
          {[
            ["↑", 0, -1],
            ["←", -1, 0],
            ["↓", 0, 1],
            ["→", 1, 0],
          ].map(([label, x, z]) => (
            <button
              key={label}
              aria-label={"Move " + label}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                pad.x = Number(x);
                pad.z = Number(z);
              }}
              onLostPointerCapture={() => {
                pad.x = pad.z = 0;
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <dialog
        ref={dialog}
        onCancel={() => setPanel(null)}
        aria-labelledby="panel-heading"
      >
        <div className="dialog-top">
          <span className="kicker">GHOST / FIELD ARCHIVE</span>
          <button
            className="icon"
            aria-label="Close panel"
            onClick={() => setPanel(null)}
          >
            <X />
          </button>
        </div>
        <h2 id="panel-heading">
          {panel === "map"
            ? "World index"
            : panel === "settings"
              ? "World settings"
              : "Exhibit record"}
        </h2>
        {panel === "map" && (
          <>
            <p>Choose a destination for a guided visit.</p>
            {rooms.map((r, j) =>
              j === 7 && !mirrorSeen ? null : (
                <button
                  className="station-row"
                  key={r.name}
                  onClick={() => {
                    if (j === 7) setSpectral(true);
                    go(j);
                  }}
                >
                  <span>{visited.has(j) ? "●" : "○"}</span>
                  {r.name}
                  <ArrowRight />
                </button>
              ),
            )}
            <a className="quick-link" href="/portfolio#projects">
              Browse all projects directly ↗
            </a>
          </>
        )}
        {panel === "settings" && (
          <div className="setting-list">
            <label>
              Rendering quality
              <select
                value={quality}
                onChange={(e) =>
                  e.target.value === "STATIC"
                    ? router.push("/portfolio")
                    : setQuality(e.target.value as Quality)
                }
              >
                {["ULTRA", "HIGH", "MEDIUM", "LOW", "STATIC"].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label>
              Temporal echoes
              <input
                type="checkbox"
                checked={echoes}
                onChange={(e) => setEchoes(e.target.checked)}
              />
            </label>
            <p>
              Echoes replay recent movement within this world. Their coordinates
              stay in this tab’s memory.
            </p>
            <button
              onClick={() => {
                setGuide((n) => n + 1);
                setPanel(null);
                setMode("walk");
              }}
            >
              <Eye /> Ask GHOST to guide you
            </button>
            <button
              onClick={() => {
                setVisited(new Set());
                setViewed(new Set());
                setMirrorSeen(false);
                setInteractions(0);
                setReset((n) => n + 1);
                setSpectral(false);
                setMode("arrival");
                setPanel(null);
              }}
            >
              <Footprints /> Reset visit
            </button>
            <a href="/portfolio">Exit to Quick Portfolio ↗</a>
          </div>
        )}
        {panel === "record" &&
          (metrics.room === 7 && record === 7 ? (
            <>
              <AudioLines />
              <p>
                The shutter rises in the shared world coordinates. A second
                camera renders the cracked mirror into a capped texture. The
                observer uses line of sight, proximity and room history to
                choose its next state.
              </p>
              <dl>
                <dt>Observer</dt>
                <dd>{metrics.state}</dd>
                <dt>Rendered frame</dt>
                <dd>
                  {metrics.triangles} triangles · {metrics.fps} FPS
                </dd>
                <dt>Session</dt>
                <dd>
                  {visited.size} sectors · {viewed.size} records ·{" "}
                  {interactions} interactions
                </dd>
              </dl>
              <a href={PROJECTS[8].github}>Rendering source ↗</a>
            </>
          ) : (
            <>
              {metrics.room === 6 && (
                <div className="layer-tabs">
                  {PROJECTS.slice(5).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setRecord(p.id);
                        setViewed((prev) => new Set(prev).add(p.id));
                      }}
                    >
                      {p.title}
                    </button>
                  ))}
                </div>
              )}
              <Record key={record + "-" + node} id={record} node={node} />
            </>
          ))}
      </dialog>
    </main>
  );
}
