"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import * as T from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { buildStation } from "./station";
import type { wind } from "./wind";
import { wallShadow } from "./shadow";
import { createDirector } from "./director";
import { createObserver } from "./observer";
import { passable, presets, roomAt, rooms, type Quality } from "./plan";

export type Input = {
  mode: "arrival" | "walk" | "tour";
  intro: boolean;
  audio: ReturnType<typeof wind> | null;
  intensity: number;
  pulse: number;
  pulseEnabled: boolean;
  handEnabled: boolean;
  touch: number;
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
  finishIntro: () => void;
  report: (o: Output) => void;
  inspect: (id: number, node?: number) => void;
  mirror: () => void;
  fail: () => void;
};
type SimulationProps = Props & { adjustResolution: (factor: number) => void };
type Echo = { x: number; z: number; t: number };

function Simulation(props: SimulationProps) {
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
  latest: React.RefObject<SimulationProps>,
  run: React.RefObject<((dt: number) => void) | null>,
) {
  const cam = camera as T.PerspectiveCamera,
    world = buildStation(),
    ghost = createObserver();
  scene.background = new T.Color(0x050103);
  scene.fog = new T.FogExp2(0x2b010b, 0.043);
  const sky = new T.HemisphereLight(0xffe7ea, 0x540012, 0.72);
  const moon = new T.DirectionalLight(0xffe7ea, 1.15);
  moon.position.set(5, 8, -2);
  const entranceLight = new T.PointLight(0xffe7ea, 15, 11, 2);
  entranceLight.position.set(1.45, 3.87, 10.3);
  const corridorLight = new T.PointLight(0xd4193c, 110, 21, 2);
  corridorLight.position.set(-0.5, 3.6, -4);
  const group = new T.Group();
  // Stable light count prevents shader recompilation at room boundaries.
  const localLights = [
    new T.PointLight(),
    new T.PointLight(),
    new T.PointLight(),
  ];
  group.add(...localLights);
  group.add(world.root, ghost.body, sky, moon, entranceLight, corridorLight);
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 0.94;
  scene.add(group);
  cam.add(ghost.hand);
  scene.add(cam);
  const occluders = world.root.children.filter(
    (c) => c instanceof T.InstancedMesh,
  );
  const director = createDirector(world, occluders);
  const shadow = wallShadow(world.root);
  let ghostState = "DORMANT";
  const pane = new Reflector(new T.PlaneGeometry(2.1, 3), {
    textureWidth: 256,
    textureHeight: 320,
    clipBias: 0.003,
    color: 0xd99ca7,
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
  const rose = new T.Color(0xff6b7a);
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
    const showHand = ghost.hand.visible;
    ghost.hand.visible = false;
    shadow.double.visible = true;
    reflect(...args);
    shadow.double.visible = false;
    ghost.hand.visible = showHand;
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
      color: 0xffe7ea,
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
        color: 0xff6b7a,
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
    slow = 0,
    fast = 0,
    fps = 0,
    trip = -1,
    skip = 0,
    guide = 0,
    reset = 0,
    introTime = 0,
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
  let handAge = 1,
    touch = 0;
  let pending: (() => void) | undefined;
  function activate(action: () => void, x = 0, y = 0) {
    if (!latest.current.input.handEnabled) return action();
    if (pending) return;
    pending = action;
    handAge = 0;
    ghost.hand.rotation.y = -Math.atan(x * cam.aspect * 0.64);
    ghost.hand.rotation.x = Math.atan(y * 0.64);
  }
  function interactAt(x: number, y: number) {
    const p = latest.current;
    if (p.input.paused) return;
    ray.setFromCamera(new T.Vector2(x, y), cam);
    ray.far = 12;
    const hit = ray.intersectObjects(
      [
        pane,
        ghost.body,
        ...world.interact,
        ...occluders,
        ...(director.pier.visible ? [director.pier] : []),
      ],
      true,
    )[0];
    if (hit && (hit.object === pane || hit.object.parent === pane)) {
      activate(p.mirror, x, y);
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
        activate(
          () => p.inspect(hit.object.userData.room, hit.object.userData.node),
          x,
          y,
        );
        return;
      }
    }
    const id = roomAt(cam.position.x, cam.position.z);
    if (id > 0) activate(() => p.inspect(id), x, y);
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
      fast = slow = elapsed = frames = 0;
      mirrorDue = true;
      world.air.samples.value =
        i.quality === "LOW" ? 1 : i.quality === "MEDIUM" ? 2 : 3;
      target.setSize(q.mirror, Math.round(q.mirror * 1.4));
      particles.setDrawRange(0, q.dust);
      lastQuality = i.quality;
    }
    time += dt;
    mirrorElapsed += dt;
    publish += dt;
    // Do not count a paused tab, modal or initial shader compilation as sustained load.
    if (raw < 0.5) {
      elapsed += raw;
      frames++;
    }
    if (elapsed >= 1.2) {
      fps = Math.round(frames / elapsed);
      slow = fps < 50 ? slow + 1 : 0;
      fast = fps >= 58 ? fast + 1 : 0;
      // Keep the selected geometry, effects and UI intact. Recover more slowly
      // than we downscale so a change of scenery doesn't cause rapid resizing.
      if (slow >= 2 || fast >= 5) {
        p.adjustResolution(slow ? (fps < 32 ? 0.79 : 0.9) : 1.06);
        slow = fast = 0;
      }
      elapsed = 0;
      frames = 0;
    }
    if (i.trip !== trip || reset !== i.reset || !i.handEnabled) {
      pending = undefined;
      handAge = 1;
    }
    if (touch !== i.touch) {
      touch = i.touch;
      const id = roomAt(cam.position.x, cam.position.z);
      if (id > 0) activate(() => p.inspect(id));
    }
    handAge = Math.min(1, handAge + Math.min(0.14, raw) / 0.73);
    ghost.touch(handAge);
    if (pending && handAge === 1) {
      const action = pending;
      pending = undefined;
      action();
    }
    if (reset !== i.reset) {
      reset = i.reset;
      introTime = 0;
      echoes.length = 0;
      start();
      ghost.reset();
      director.reset(i);
      waypoints.length = 0;
    }
    if (i.trip !== trip) {
      trip = i.trip;
      waypoints.length = 0;
      lookTarget = null;
      if (i.mode === "tour") {
        const r = rooms[i.destination],
          here = rooms[Math.max(0, roomAt(cam.position.x, cam.position.z))];
        if (Math.abs(cam.position.x) > 4.25) {
          waypoints.push(
            new T.Vector3(cam.position.x, 1.8, here.z),
            new T.Vector3(0, 1.8, here.z),
          );
        } else if (director.pier.visible && cam.position.x > 2) {
          // Approach the centre aisle around the side of the active pier.
          const z = cam.position.z;
          if (z > 3.4 && z < 5.3 && cam.position.x > 3.78)
            waypoints.push(new T.Vector3(cam.position.x, 1.8, 5.5));
          waypoints.push(new T.Vector3(0, 1.8, waypoints[0]?.z ?? z));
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
        if (
          !director.blocks(nx, cam.position.z) &&
          passable(nx, cam.position.z, shift > 0.91)
        )
          cam.position.x = nx;
        if (
          !director.blocks(cam.position.x, nz) &&
          passable(cam.position.x, nz, shift > 0.91)
        )
          cam.position.z = nz;
      } else keys.clear();
    } else keys.clear();
    cam.rotation.set(pitch, yaw, 0, "YXZ");
    cam.updateMatrixWorld();
    const room = Math.max(0, roomAt(cam.position.x, cam.position.z));
    const atMirror = cam.position.distanceTo(pane.position) < 6;
    shift = T.MathUtils.damp(
      shift,
      i.spectral || cam.position.z < -26.8 ? 1 : 0,
      2,
      dt,
    );
    if (!i.spectral && cam.position.z < -27.5 && i.mode === "walk")
      cam.position.z = -27;
    world.phase.value = shift;
    world.clock.value = time;
    world.lights.sort(
      (a, b) =>
        a.position.distanceToSquared(cam.position) -
        b.position.distanceToSquared(cam.position),
    );
    localLights.forEach((light, n) => {
      const source = world.lights[n];
      light.position.copy(source.position);
      light.color.copy(source.color);
      light.distance = source.distance;
      light.intensity =
        source.intensity *
        (1 -
          T.MathUtils.smoothstep(
            light.position.distanceTo(cam.position),
            9,
            17,
          ));
    });
    world.wall.position.y = 5.8 * shift;
    world.shift.visible = shift > 0.015;
    if (world.shift.visible || atMirror)
      world.shift.children.forEach((o, n) => {
        o.position.y =
          -1 + shift * (2 + (n % 4) * 0.62 + 0.19 * Math.sin(time * 0.65 + n));
        o.rotation.z = 0.2 * Math.sin(n + time * 0.2) * shift;
      });
    world.shaftMat.uniforms.t.value = time;
    if (i.intro) introTime += Math.min(0.4, raw);
    const intro = i.intro ? Math.min(1, introTime / 5.2) : 1;
    if (i.intro && intro === 1) p.finishIntro();
    if (i.mode === "arrival") {
      const narrow = cam.aspect < 0.95;
      yaw = narrow ? -0.39 : -0.18;
      pitch = narrow ? -0.245 : 0.035;
      cam.position.z = (narrow ? 14.2 : 12.5) + 1.3 * (1 - intro);
    }
    entranceLight.intensity = 2 + 13 * T.MathUtils.smoothstep(intro, 0.24, 0.9);
    corridorLight.intensity = 80 + 75 * Math.sin(intro * Math.PI);
    sky.intensity = 0.36 + intro * 0.35 + shift * 0.26;
    (scene.fog as T.FogExp2).density = 0.043 + shift * 0.009;
    world.interactives.forEach((o, n) => {
      o.rotation.y = time * (0.16 + n * 0.035);
      o.position.y = (n ? 1.8 : 2.1) + 0.13 * Math.sin(time + n);
    });
    const event = director.tick(dt, cam, room, i, ghostState, shift);
    shadow.update(
      event.shadowTime,
      shift,
      director.band(shadow.memory.position),
      i.intensity,
    );
    (pane.material as T.ShaderMaterial).uniforms.color.value
      .set(0xd99ca7)
      .lerp(rose, director.band(pane.position));
    const state = ghost.tick(
      dt,
      cam,
      room,
      i.visited,
      shift,
      i.guide !== guide,
      occluders,
      atMirror || room > 0,
      intro,
      director.band(ghost.body.position),
      i.intensity,
      canvas.height,
    );
    ghostState = state;
    world.chambersArt.tick(time, cam.position, director.band);
    world.haze.tick(
      time,
      ghost.body.position,
      shift,
      director.band,
      intro,
      i.quality === "LOW",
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
      if (!i.echoes || shift <= 0.45) {
        m.visible = false;
        return;
      }
      const s = echoes.find((v) => v.t >= time - 3 - n * 3);
      m.visible =
        !!s && Math.hypot(cam.position.x - s.x, cam.position.z - s.z) > 1.1;
      if (s) m.position.set(s.x, 1, s.z);
    });
    if (mirrorElapsed >= q.interval && atMirror) {
      mirrorElapsed = 0;
      mirrorDue = true;
    }
    if (publish > 0.32) {
      publish = 0;
      i.audio?.update(cam.position.x, cam.position.z, yaw, time);
      canvas.dataset.dpr = gl.getPixelRatio().toFixed(2);
      canvas.dataset.hand = String(ghost.hand.visible);
      canvas.dataset.shadow = String(event.shadowTime < 6);
      canvas.dataset.pulse = world.air.radius.value.toFixed(1);
      canvas.dataset.blindSpot = String(event.changes);
      canvas.dataset.pier = String(director.pier.visible);
      canvas.dataset.phase = shift.toFixed(2);
      canvas.dataset.fps = String(fps);
      canvas.dataset.position = cam.position
        .toArray()
        .map((v) => v.toFixed(2))
        .join(",");
      canvas.dataset.ghost = ghost.body.position
        .toArray()
        .map((v) => v.toFixed(2))
        .join(",");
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
    world.haze.dispose();
    world.chambersArt.dispose();
    cam.remove(ghost.hand);
    scene.remove(cam);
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
      if (o instanceof T.InstancedMesh) o.dispose();
      if (o instanceof T.Sprite) resources.add(o.material);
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
  // Start phones near 0.75 DPR. Only increase after sustained headroom.
  const [scale, setScale] = useState(props.input.quality === "LOW" ? 0.79 : 1);
  const [area, setArea] = useState(
    () => window.innerWidth * window.innerHeight,
  );
  const preset = presets[props.input.quality];
  const baseDpr = Math.min(
    window.devicePixelRatio,
    preset.dpr,
    Math.sqrt(preset.pixels / Math.max(1, area)),
  );
  const [hidden, setHidden] = useState(false);
  const { audio, paused } = props.input;
  useEffect(() => {
    if (hidden || paused) audio?.mute();
  }, [audio, hidden, paused]);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    const resize = () => setArea(window.innerWidth * window.innerHeight);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return (
    <Canvas
      frameloop={hidden || props.input.paused ? "never" : "always"}
      dpr={baseDpr * scale}
      camera={{ fov: 65, near: 0.06, far: 95 }}
      gl={{ antialias: false, powerPreference: "default" }}
    >
      <Suspense fallback={null}>
        <Simulation
          {...props}
          adjustResolution={(factor) =>
            setScale((value) => T.MathUtils.clamp(value * factor, 0.65, 1))
          }
        />
      </Suspense>
    </Canvas>
  );
}
