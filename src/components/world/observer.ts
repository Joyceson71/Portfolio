import * as T from "three";
import { witness } from "./witness";
import { spectralFigure } from "./sculpture";
import { rooms } from "./plan";
export function createObserver() {
  const body = new T.Group();
  let fallback: ReturnType<typeof spectralFigure> | undefined;
  let headYaw = 0;
  const spirit = witness(body, () => {
    fallback = spectralFigure();
    body.add(fallback.body);
  });
  const entrance = new T.Vector3(1.38, 0.1, 8.55);
  body.position.copy(entrance);
  let state = "DORMANT",
    approaching = false,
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
    intro: number,
    pulse: number,
    intensity: number,
    bufferHeight: number,
  ) {
    age += dt;
    phase += dt;
    if (approaching && intro === 1) {
      body.position.copy(entrance);
      fade = 1;
    }
    approaching = intro < 1;
    dwell = lastRoom === room ? dwell + dt : 0;
    lastRoom = room;
    const distance = body.position.distanceTo(cam.position);
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
    );
    direction.copy(body.position);
    direction.y += 1.6;
    const watching = frustum.containsPoint(direction);
    const enter = (s: string) => {
      state = s;
      age = 0;
    };
    if (intro < 1) {
      age = 0;
      const approach = T.MathUtils.smoothstep(intro, 0.13, 0.83);
      body.position.copy(entrance);
      body.position.z -= (1 - approach) * 11;
      body.position.x -= (1 - approach) * 1.15;
      fade =
        T.MathUtils.smoothstep(intro, 0.12, 0.42) *
        (1 - 0.4 * Math.exp(-(((intro - 0.82) / 0.07) ** 2)));
    } else if (explicit) {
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
      intensity > 0 &&
      age > (state === "DORMANT" ? 9 : 15) / intensity
    ) {
      direction.subVectors(body.position, cam.position);
      direction.y += 1.5;
      ray.set(cam.position, direction.normalize());
      ray.far = Math.max(0, distance - 0.75);
      const hidden =
        !watching ||
        (distance > 5 && ray.intersectObjects(occluders, false).length > 0);
      const roll = 0.5 + 0.5 * Math.sin(Math.floor(phase) * 13.7 + room * 9.1);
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
    if (intro >= 1)
      fade = T.MathUtils.damp(fade, state === "VANISHING" ? 0 : 1, 2, dt);
    body.position.y = entrance.y + 0.012 * Math.sin(phase * 0.65);
    body.scale.y = 1 + 0.003 * Math.sin(phase * 1.1);
    const yaw = Math.atan2(
      cam.position.x - body.position.x,
      cam.position.z - body.position.z,
    );
    const moving =
      state === "GUIDING" || state === "WANDERING" || state === "APPROACHING";
    const heading =
      moving &&
      Math.hypot(goal.x - body.position.x, goal.z - body.position.z) > 0.3
        ? Math.atan2(goal.x - body.position.x, goal.z - body.position.z)
        : watching
          ? yaw
          : body.rotation.y;
    body.rotation.y += Math.sin(heading - body.rotation.y) * dt * 0.8;
    headYaw = T.MathUtils.damp(
      headYaw,
      T.MathUtils.clamp(Math.sin(yaw - body.rotation.y), -0.55, 0.55),
      2.2,
      dt,
    );
    if (fallback) {
      const { head, material, eyes, faceMaterial } = fallback;
      head.rotation.set(
        0.105 + Math.sin(phase * 0.63) * 0.035,
        headYaw,
        -0.096 + Math.sin(phase * 0.42) * 0.025,
      );
      material.uniforms.time.value = phase;
      material.uniforms.opacity.value = fade * (0.84 + 0.16 * shift);
      material.uniforms.intensity.value = 1.25 + 0.47 * shift;
      faceMaterial.opacity = fade * 0.84;
      eyes.opacity = fade * 0.5;
    }
    // Project the 44 cm head into the actual drawing buffer, including adaptive DPR.
    direction.copy(body.position);
    direction.y += 2;
    const eyeDepth = -direction.applyMatrix4(cam.matrixWorldInverse).z;
    const facePixels =
      (0.22 * bufferHeight * cam.projectionMatrix.elements[5]) /
      Math.max(0.1, eyeDepth);
    spirit.animate(
      phase,
      headYaw * 0.78,
      distance,
      facePixels,
      fade,
      Math.max(
        shift,
        pulse,
        Math.sin(intro * Math.PI) ** 4,
        state === "REAPPEARING" ? 0.85 : 0,
      ),
    );
    return state;
  }
  function reset() {
    approaching = false;
    state = "DORMANT";
    age = phase = dwell = lastRoom = 0;
    fade = 1;
    body.position.copy(entrance);
    headYaw = 0;
  }
  return { body, tick, reset, ...spirit };
}
