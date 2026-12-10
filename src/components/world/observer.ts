import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { spectralFigure } from "./sculpture";
import { rooms } from "./plan";
export function createObserver() {
  const figure = spectralFigure();
  const { body, head, material, eyes } = figure;
  const fallback = new T.Group();
  fallback.add(...body.children.slice());
  body.add(fallback);
  let disposed = false;
  let nunHead: T.Object3D | undefined;
  const drapery: { weights: number[]; index: number }[] = [];
  const entrance = new T.Vector3(1.32, 0.04, 7.35);
  const costume = new Set<T.MeshStandardMaterial>();
  new GLTFLoader().load("/models/valak.glb", ({ scene }) => {
    scene.traverse((part) => {
      if (!(part instanceof T.Mesh)) return;
      const fabric = part.material as T.MeshStandardMaterial;
      if (disposed) {
        part.geometry.dispose();
        fabric.map?.dispose();
        fabric.normalMap?.dispose();
        fabric.dispose();
      } else {
        fabric.alphaHash = true;
        costume.add(fabric);
        const index = part.morphTargetDictionary?.Draft;
        if (index !== undefined && part.morphTargetInfluences) {
          drapery.push({ weights: part.morphTargetInfluences, index });
        }
      }
    });
    if (disposed) return;
    body.add(scene);
    fallback.visible = false;
    nunHead = scene.getObjectByName("Head");
  }, undefined, (error) => console.warn("Nun model could not load", error));
  body.position.copy(entrance);
  let state = "DORMANT",
    age = 0,
    fade = 1,
    phase = 0,
    lastRoom = 0,
    dwell = 0;
  const goal = new T.Vector3(),
    frustum = new T.Frustum(),
    matrix = new T.Matrix4(),
    direction = new T.Vector3();
  const ray = new T.Raycaster();
  function tick(
    dt: number,
    cam: T.Camera,
    room: number,
    seen: Set<number>,
    shift: number,
    explicit: boolean,
    occluders: T.Object3D[],
    near: boolean,
  ) {
    age += dt;
    phase += dt;
    dwell = lastRoom === room ? dwell + dt : 0;
    lastRoom = room;
    const distance = body.position.distanceTo(cam.position);
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
    );
    const watching = frustum.containsPoint(
      body.position.clone().add(new T.Vector3(0, 1.6, 0)),
    );
    const enter = (s: string) => {
      state = s;
      age = 0;
    };
    if (explicit) {
      enter("GUIDING");
      const next =
        rooms.find((r, i) => i > 0 && i < 7 && !seen.has(i)) || rooms[0];
      goal.set(Math.sign(next.x) * 3.5, 0.18, next.z);
    } else if (state === "VANISHING" && age > 2.4) {
      const r = rooms[room] || rooms[0];
      body.position.set(
        room ? r.x + Math.sign(r.x) * 2 : -2.8,
        0.18,
        room ? r.z - 2 : Math.max(-24, cam.position.z - 9),
      );
      enter("REAPPEARING");
    } else if (state === "REAPPEARING" && age > 2.8) {
      enter("OBSERVING");
    } else if (
      !["VANISHING", "REAPPEARING"].includes(state) &&
      age > (state === "DORMANT" ? 6 : 9)
    ) {
      direction.subVectors(body.position, cam.position);
      direction.y += 1.5;
      ray.set(cam.position, direction.normalize());
      ray.far = Math.max(0, distance - 0.75);
      const hidden =
        !watching ||
        (distance > 5 && ray.intersectObjects(occluders, false).length > 0);
      const roll = Math.random();
      if (
        distance > 19 ||
        (hidden && roll < 0.64) ||
        (near && dwell > 22 && roll < 0.32)
      )
        enter("VANISHING");
      else if (distance > 5 && roll < 0.58) {
        enter("APPROACHING");
        goal.copy(cam.position).lerp(body.position, 0.48);
      } else if (roll < 0.76) {
        enter("WANDERING");
        goal.copy(body.position);
        goal.x += (roll - 0.58) * 8 - 0.7;
        goal.z -= 1.2;
      } else enter("OBSERVING");
    }
    if (["APPROACHING", "WANDERING", "GUIDING"].includes(state)) {
      body.position.x = T.MathUtils.damp(body.position.x, goal.x, 0.24, dt);
      body.position.z = T.MathUtils.damp(body.position.z, goal.z, 0.24, dt);
    }
    fade = T.MathUtils.damp(fade, state === "VANISHING" ? 0 : 1, 2, dt);
    body.position.y = entrance.y + 0.012 * Math.sin(phase * 0.65);
    body.scale.y = 1 + 0.003 * Math.sin(phase * 1.1);
    const yaw = Math.atan2(
      cam.position.x - body.position.x,
      cam.position.z - body.position.z,
    );
    const moving = state === "GUIDING" || state === "WANDERING" || state === "APPROACHING";
    const heading = moving && Math.hypot(goal.x - body.position.x, goal.z - body.position.z) > 0.3
      ? Math.atan2(goal.x - body.position.x, goal.z - body.position.z)
      : watching ? yaw : body.rotation.y;
    body.rotation.y += Math.sin(heading - body.rotation.y) * dt * 0.8;
    head.rotation.y = T.MathUtils.damp(
      head.rotation.y,
      T.MathUtils.clamp(Math.sin(yaw - body.rotation.y), -0.55, 0.55),
      2.2,
      dt,
    );
    head.rotation.x = 0.105 + Math.sin(phase * 0.63) * 0.035;
    head.rotation.z = -0.096 + Math.sin(phase * 0.42) * 0.025;
    material.uniforms.time.value = phase;
    material.uniforms.opacity.value = fade * (0.84 + 0.16 * shift);
    material.uniforms.intensity.value = 1.25 + 0.47 * shift;
    figure.faceMaterial.opacity = fade * 0.84;
    eyes.opacity = fade * 0.5;
    if (nunHead) {
      nunHead.rotation.set(0.045 + 0.012 * Math.sin(phase * 0.43),
        head.rotation.y * 0.77, -0.047 + 0.009 * Math.sin(phase * 0.31), "YXZ");
    }
    for (const fabric of costume) fabric.opacity = fade;
    const draft = 0.45 + 0.28 * Math.sin(phase * 0.81) + 0.18 * Math.sin(phase * 1.37);
    for (const { weights, index } of drapery) weights[index] = draft;
    return state;
  }
  function reset() {
    state = "DORMANT";
    age = phase = dwell = lastRoom = 0;
    fade = 1;
    body.position.copy(entrance);
    head.rotation.set(0, 0, 0);
  }
  return { ...figure, tick, reset, dispose() { disposed = true; } };
}
