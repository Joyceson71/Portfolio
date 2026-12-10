"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import * as T from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { buildStation } from "./station";
import { createObserver } from "./observer";
import { passable, presets, roomAt, rooms, type Quality } from "./plan";

export type Input = {
  mode: "arrival" | "walk" | "tour";
  spectral: boolean;
  echoes: boolean;
  quality: Quality;
  destination: number;
  trip: number;
  skip: number;
  guide: number;
  reset: number;
  paused: boolean;
  pad: { x: number; z: number };
  visited: Set<number>;
};
export type Output = {
  room: number;
  state: string;
  fps: number;
  triangles: number;
  atMirror: boolean;
  moving: boolean;
};
type Props = {
  input: Input;
  report: (o: Output) => void;
  inspect: (id: number, node?: number) => void;
  mirror: () => void;
  degrade: () => void;
  fail: () => void;
};
type Echo = { x: number; z: number; t: number };

function Simulation(props: Props) {
  const { scene, camera, gl } = useThree();
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  }, [props]);
  const run = useRef<((dt: number) => void) | null>(null);
  useEffect(
    () => mountWorld(scene, camera, gl, latest, run),
    [scene, camera, gl],
  );
  useFrame((_, dt) => run.current?.(dt));
  return null;
}
function mountWorld(
  scene: T.Scene,
  camera: T.Camera,
  gl: T.WebGLRenderer,
  latest: React.RefObject<Props>,
  run: React.RefObject<((dt: number) => void) | null>,
) {
  const cam = camera as T.PerspectiveCamera,
    world = buildStation(),
    ghost = createObserver();
  scene.background = new T.Color(0x263332);
  scene.fog = new T.FogExp2(0x344441, 0.043);
  const sky = new T.HemisphereLight(0xa6bdb8, 0x262a28, 0.72);
  const moon = new T.DirectionalLight(0xb7c9c3, 1.65);
  moon.position.set(5, 8, -2);
  const entranceLight = new T.PointLight(0xc0d3c8, 18, 13, 2);
  entranceLight.position.set(-3.6, 4.7, 8);
  const corridorLight = new T.PointLight(0x9cbaae, 13, 11, 2);
  corridorLight.position.set(2.9, 5.1, -10);
  const group = new T.Group();
  group.add(world.root, ghost.body, sky, moon, entranceLight, corridorLight);
  scene.add(group);
  const occluders = world.root.children.filter(
    (c) => c instanceof T.InstancedMesh,
  );
  const pane = new Reflector(new T.PlaneGeometry(2.1, 3), {
    textureWidth: 256,
    textureHeight: 320,
    clipBias: 0.003,
    color: 0x89998e,
    multisample: 0,
  });
  pane.position.set(-4.38, 2.15, 7.8);
  pane.rotation.y = Math.PI / 2;
  group.add(pane);
  for (const [a, b, c, d] of [
    [-0.93, 1.4, 0.28, -0.14],
    [0.28, -0.14, 0.9, -1.31],
    [0.28, -0.14, -0.22, -1.4],
    [0.28, -0.14, 0.99, 0.42],
  ]) {
    const line = new T.Line(
      new T.BufferGeometry().setFromPoints([
        new T.Vector3(a, b, 0.012),
        new T.Vector3(c, d, 0.012),
      ]),
      new T.LineBasicMaterial({ color: 0x667976 }),
    );
    pane.add(line);
  }
  const target = pane.getRenderTarget(),
    reflect = pane.onBeforeRender.bind(pane);
  let mirrorDue = true;
  pane.onBeforeRender = (...args) => {
    if (!mirrorDue) return;
    mirrorDue = false;
    const visible = world.shift.visible;
    world.shift.visible = true;
    const lift = world.shift.position.y;
    world.shift.position.y = 1.8 * (1 - world.phase.value);
    reflect(...args);
    world.shift.position.y = lift;
    world.shift.visible = visible;
  };
  const dust = new Float32Array(340 * 3);
  for (let i = 0; i < 340; i++) {
    dust[i * 3] = Math.sin(i * 4.37) * 4.7;
    dust[i * 3 + 1] = 0.3 + ((i * 41) % 101) / 18;
    dust[i * 3 + 2] = 15 - ((i * 83) % 457) / 10;
  }
  const particles = new T.BufferGeometry();
  particles.setAttribute("position", new T.BufferAttribute(dust, 3));
  const motes = new T.Points(
    particles,
    new T.PointsMaterial({
      color: 0xd1d5bf,
      opacity: 0.4,
      transparent: true,
      size: 0.021,
      depthWrite: false,
    }),
  );
  group.add(motes);
  const echoes: Echo[] = [],
    trails: T.Mesh[] = [];
  const traceGeo = new T.LatheGeometry(
    [
      [0.015, -0.85],
      [0.28, -0.76],
      [0.21, -0.18],
      [0.25, 0.25],
      [0.31, 0.43],
      [0.1, 0.52],
      [0.135, 0.63],
      [0.13, 0.78],
      [0.068, 0.86],
      [0.01, 0.87],
    ].map(([x, y]) => new T.Vector2(x, y)),
    16,
  );
  for (let i = 0; i < 3; i++) {
    const trace = new T.Mesh(
      traceGeo,
      new T.MeshBasicMaterial({
        color: 0xa7c6bc,
        transparent: true,
        opacity: 0.1 - i * 0.022,
        depthWrite: false,
      }),
    );
    group.add(trace);
    trails.push(trace);
  }
  const keys = new Set<string>(),
    canvas = gl.domElement,
    ray = new T.Raycaster();
  let yaw = 0,
    pitch = 0,
    time = 0,
    shift = 0,
    sample = 0,
    publish = 0,
    mirrorElapsed = 0,
    elapsed = 0,
    frames = 0,
    bad = 0,
    fps = 0,
    trip = -1,
    skip = 0,
    guide = 0,
    reset = 0,
    lastQuality = "";
  let dragging = false,
    lastX = 0,
    lastY = 0,
    travel = 0;
  const waypoints: T.Vector3[] = [],
    look = new T.Vector3(),
    goal = new T.Vector3();
  let lookTarget: T.Vector3 | null = null;
  function start() {
    cam.position.set(-0.85, 1.9, 12.5);
    yaw = -0.14;
    pitch = 0.035;
    cam.rotation.set(pitch, yaw, 0, "YXZ");
  }
  start();
  const key = (e: KeyboardEvent) => {
    const input = latest.current.input;
    if (
      e.target instanceof HTMLElement &&
      e.target.closest("input,textarea,select,[role=dialog]")
    )
      return;
    if (input.mode !== "walk" || input.paused) return;
    if (
      [
        "KeyW",
        "KeyA",
        "KeyS",
        "KeyD",
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "KeyQ",
        "KeyT",
      ].includes(e.code)
    ) {
      e.preventDefault();
      keys.add(e.code);
    }
    if (e.code === "KeyE" && !e.repeat) interactAt(0, 0);
  };
  function interactAt(x: number, y: number) {
    const p = latest.current;
    if (p.input.paused) return;
    ray.setFromCamera(new T.Vector2(x, y), cam);
    ray.far = 12;
    const hit = ray.intersectObjects(
      [pane, ghost.body, ...world.interact, ...occluders],
      true,
    )[0];
    if (hit && (hit.object === pane || hit.object.parent === pane)) {
      p.mirror();
      return;
    }
    if (hit) {
      let parent: T.Object3D | null = hit.object;
      while (parent) {
        if (parent === ghost.body) {
          guide = -1;
          return;
        }
        parent = parent.parent;
      }
      if (typeof hit.object.userData.room === "number") {
        p.inspect(hit.object.userData.room, hit.object.userData.node);
        return;
      }
    }
    const id = roomAt(cam.position.x, cam.position.z);
    if (id > 0) p.inspect(id);
  }
  const up = (e: KeyboardEvent) => keys.delete(e.code);
  const clear = () => {
    keys.clear();
    dragging = false;
    latest.current.input.pad.x = latest.current.input.pad.z = 0;
  };
  const down = (e: PointerEvent) => {
    if (latest.current.input.paused) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    travel = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX,
      dy = e.clientY - lastY;
    travel += Math.abs(dx) + Math.abs(dy);
    if (latest.current.input.mode === "walk") {
      yaw -= dx * 0.004;
      pitch = T.MathUtils.clamp(pitch - dy * 0.003, -1, 1);
    }
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const release = (e: PointerEvent) => {
    if (dragging && travel < 7) {
      const r = canvas.getBoundingClientRect();
      interactAt(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        1 - ((e.clientY - r.top) / r.height) * 2,
      );
    }
    dragging = false;
  };
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", clear);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", clear);
  const lost = (e: Event) => {
    e.preventDefault();
    latest.current.fail();
  };
  canvas.addEventListener("webglcontextlost", lost);
  run.current = (raw) => {
    const p = latest.current,
      i = p.input,
      q = presets[i.quality],
      dt = Math.min(0.075, raw);
    if (lastQuality !== i.quality) {
      target.setSize(q.mirror, Math.round(q.mirror * 1.4));
      particles.setDrawRange(0, q.dust);
      ghost.streamers.visible = i.quality !== "LOW";
      world.shaftMat.visible = i.quality !== "LOW";
      lastQuality = i.quality;
    }
    time += dt;
    mirrorElapsed += dt;
    publish += dt;
    elapsed += raw;
    frames++;
    if (elapsed > 2) {
      fps = Math.round(frames / elapsed);
      bad = fps < 23 ? bad + 1 : 0;
      if (bad >= 3) {
        p.degrade();
        bad = 0;
      }
      elapsed = 0;
      frames = 0;
    }
    if (reset !== i.reset) {
      reset = i.reset;
      echoes.length = 0;
      start();
      ghost.reset();
      waypoints.length = 0;
    }
    if (i.trip !== trip) {
      trip = i.trip;
      waypoints.length = 0;
      lookTarget = null;
      if (i.mode === "tour") {
        const r = rooms[i.destination],
          here = rooms[Math.max(0, roomAt(cam.position.x, cam.position.z))];
        if (Math.abs(cam.position.x) > 4) {
          waypoints.push(
            new T.Vector3(cam.position.x, 1.8, here.z),
            new T.Vector3(0, 1.8, here.z),
          );
        }
        waypoints.push(
          new T.Vector3(0, 1.8, r.z),
          new T.Vector3(r.x === 0 ? 0 : r.x - Math.sign(r.x) * 1.45, 1.8, r.z),
        );
        lookTarget = new T.Vector3(
          r.x ? Math.sign(r.x) * 17 : 0,
          2.3,
          r.x ? r.z : r.z - 8,
        );
      }
    }
    if (i.mode !== "tour") {
      waypoints.length = 0;
      lookTarget = null;
    }
    if (skip !== i.skip) {
      skip = i.skip;
      if (waypoints.length) {
        cam.position.copy(waypoints[waypoints.length - 1]);
        waypoints.length = 0;
      }
    }
    if (!p.input.paused) {
      if (waypoints.length) {
        const dest = waypoints[0];
        goal.subVectors(dest, cam.position);
        const dist = goal.length();
        if (dist < 0.12) {
          waypoints.shift();
        } else {
          cam.position.addScaledVector(
            goal.normalize(),
            Math.min(dist, dt * 5),
          );
        }
      }
      if (i.mode === "tour" && lookTarget) {
        look.copy(waypoints[0] || lookTarget).sub(cam.position);
        if (look.lengthSq() > 0.05) {
          const a = Math.atan2(-look.x, -look.z);
          yaw +=
            Math.atan2(Math.sin(a - yaw), Math.cos(a - yaw)) *
            (1 - Math.exp(-dt * 4));
          pitch = T.MathUtils.damp(pitch, 0.02, 3, dt);
        }
      }
      if (i.mode === "walk") {
        yaw +=
          dt * 1.55 * (Number(keys.has("KeyQ")) - Number(keys.has("KeyT")));
        const forward =
          Number(keys.has("KeyW") || keys.has("ArrowUp")) -
          Number(keys.has("KeyS") || keys.has("ArrowDown")) -
          i.pad.z;
        const side =
          Number(keys.has("KeyD") || keys.has("ArrowRight")) -
          Number(keys.has("KeyA") || keys.has("ArrowLeft")) +
          i.pad.x;
        const speed = (dt * 3.85) / Math.max(1, Math.hypot(side, forward));
        const nx =
          cam.position.x +
          (Math.cos(yaw) * side - Math.sin(yaw) * forward) * speed;
        const nz =
          cam.position.z -
          (Math.cos(yaw) * forward + Math.sin(yaw) * side) * speed;
        if (passable(nx, cam.position.z, shift > 0.91)) cam.position.x = nx;
        if (passable(cam.position.x, nz, shift > 0.91)) cam.position.z = nz;
      } else keys.clear();
    } else keys.clear();
    cam.rotation.set(pitch, yaw, 0, "YXZ");
    cam.updateMatrixWorld();
    const room = Math.max(0, roomAt(cam.position.x, cam.position.z));
    const atMirror = cam.position.distanceTo(pane.position) < 6;
    shift = T.MathUtils.damp(shift, i.spectral ? 1 : 0, 2, dt);
    if (!i.spectral && cam.position.z < -27.5 && i.mode === "walk")
      cam.position.z = -27;
    world.phase.value = shift;
    world.clock.value = time;
    world.lights.forEach((l) => {
      l.visible =
        l.position.distanceToSquared(cam.position) <
        (i.quality === "LOW" ? 155 : i.quality === "MEDIUM" ? 265 : 480);
    });
    world.wall.position.y = 5.8 * shift;
    world.shift.visible = shift > 0.015;
    world.shift.children.forEach((o, n) => {
      o.position.y =
        -1 + shift * (2 + (n % 4) * 0.62 + 0.19 * Math.sin(time * 0.65 + n));
      o.rotation.z = 0.2 * Math.sin(n + time * 0.2) * shift;
    });
    world.shaftMat.uniforms.t.value = time;
    sky.intensity = 0.96 + shift * 0.55;
    (scene.fog as T.FogExp2).density = 0.037 + shift * 0.012;
    world.interactives.forEach((o, n) => {
      o.rotation.y = time * (0.16 + n * 0.035);
      o.position.y = (n ? 1.8 : 2.1) + 0.13 * Math.sin(time + n);
    });
    const state = ghost.tick(
      dt,
      cam,
      room,
      i.visited,
      shift,
      i.guide !== guide,
      occluders,
      atMirror || room > 0,
    );
    guide = i.guide;
    motes.position.y = 0.15 * Math.sin(time * 0.21);
    motes.position.x = 0.07 * Math.cos(time * 0.35);
    sample += dt;
    if (!i.echoes) echoes.length = 0;
    else if (sample > 0.22) {
      sample = 0;
      echoes.push({ x: cam.position.x, z: cam.position.z, t: time });
      if (echoes.length > 72) echoes.shift();
    }
    trails.forEach((m, n) => {
      const s = echoes.find((v) => v.t >= time - 3 - n * 3);
      m.visible =
        !!s &&
        i.echoes &&
        shift > 0.45 &&
        Math.hypot(cam.position.x - s.x, cam.position.z - s.z) > 1.1;
      if (s) m.position.set(s.x, 1, s.z);
    });
    if (mirrorElapsed >= q.interval && atMirror) {
      mirrorElapsed = 0;
      mirrorDue = true;
    }
    if (publish > 0.18) {
      publish = 0;
      canvas.dataset.renderTriangles = String(gl.info.render.triangles);
      p.report({
        room,
        state,
        fps,
        triangles: gl.info.render.triangles,
        atMirror,
        moving: waypoints.length > 0,
      });
    }
  };
  return () => {
    run.current = null;
    ghost.dispose();
    window.removeEventListener("keydown", key);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", clear);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", release);
    canvas.removeEventListener("pointercancel", clear);
    canvas.removeEventListener("webglcontextlost", lost);
    scene.remove(group);
    const resources = new Set<{ dispose: () => void }>();
    group.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Line) {
        resources.add(o.geometry);
        for (const m of [].concat(o.material)) {
          const mat = m as T.MeshStandardMaterial;
          resources.add(mat);
          if (mat.map) resources.add(mat.map);
          if (mat.normalMap) resources.add(mat.normalMap);
        }
      }
    });
    resources.forEach((r) => r.dispose());
    target.dispose();
    echoes.length = 0;
  };
}
export default function Engine(props: Props) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    update();
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return (
    <Canvas
      frameloop={hidden || props.input.paused ? "never" : "always"}
      dpr={Math.min(
        typeof window === "undefined" ? 1 : window.devicePixelRatio,
        presets[props.input.quality].dpr,
      )}
      camera={{ fov: 65, near: 0.06, far: 95 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <Suspense fallback={null}>
        <Simulation {...props} />
      </Suspense>
    </Canvas>
  );
}
