import * as T from "three";
import type { Input } from "./Engine";
import type { buildStation } from "./station";

type Station = ReturnType<typeof buildStation>;

// The whole swept volume must be unseen, including the empty destination.
export function createDirector(world: Station, occluders: T.Object3D[]) {
  const root = world.root;
  const area = new T.Box3(
    new T.Vector3(2.25, 0, 3.65),
    new T.Vector3(3.56, 3.8, 5.05),
  );
  const center = area.getCenter(new T.Vector3());
  const margin = area.clone().expandByScalar(0.65);
  const pier = new T.Group();
  const stone = new T.MeshStandardMaterial({
    color: 0x59434c,
    roughness: 0.82,
  });
  const edge = new T.MeshStandardMaterial({
    color: 0x540012,
    emissive: 0x8f001a,
  });
  for (let j = 0; j < 11; j++) {
    const cap = j === 0 || j === 10,
      size = cap ? 1.24 : 0.87 + 0.08 * Math.sin(j);
    const slab = new T.Mesh(
      new T.BoxGeometry(size, 0.331, size),
      j === 8 ? edge : stone,
    );
    slab.position.y = 0.17 + j * 0.34;
    slab.rotation.y = cap ? 0 : 0.14 * Math.sin(j * 7);
    pier.add(slab);
  }
  pier.position.set(center.x, 0, center.z);
  pier.visible = false;
  root.add(pier);
  const frustum = new T.Frustum(),
    matrix = new T.Matrix4(),
    ray = new T.Raycaster();
  const dir = new T.Vector3(),
    sight = new T.Vector3();
  const probes = [center];
  for (const x of [area.min.x, area.max.x])
    for (const y of [0.15, area.max.y])
      for (const z of [area.min.z, area.max.z])
        probes.push(new T.Vector3(x, y, z));
  let seen = false,
    unseen = 0,
    cooldown = 0,
    scan = 0,
    elapsed = 0,
    nextPulse = 24,
    serial = 0,
    changes = 0;
  let previousRoom = 0,
    lastEvent = "quiet",
    shadowTime = 99;
  const { origin, radius } = world.air;
  const band = (point: T.Vector3) =>
    1 -
    T.MathUtils.smoothstep(
      Math.abs(point.distanceTo(origin.value) - radius.value),
      0,
      2.85,
    );
  const arches: T.Group[] = [];
  // A broken inner arcade is revealed one cross-section at a time.
  const ribs = new T.TorusGeometry(2.27, 0.061, 5, 48, Math.PI);
  const jamb = new T.BoxGeometry(0.11, 2.24, 0.12);
  for (let j = 0; j < 12; j++) {
    const frame = new T.Group();
    const mat = new T.MeshBasicMaterial({
      color: 0xff6b7a,
      transparent: true,
      depthWrite: false,
    });
    const arch = new T.Mesh(ribs, mat);
    arch.position.y = 2.2;
    frame.add(arch);
    for (const x of [-2.27, 2.27]) {
      const post = new T.Mesh(jamb, mat);
      post.position.set(x, 1.1, 0);
      frame.add(post);
    }
    frame.position.set(0, 0, 10 - j * 3.4);
    root.add(frame);
    arches.push(frame);
  }
  // Occluders and probe points are static. Turning changes the frustum,
  // but only a change of viewpoint can invalidate these line-of-sight rays.
  const lastProbe = new T.Vector3(Infinity, Infinity, Infinity);
  let unobstructed = false;
  function visible(camera: T.Camera) {
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    if (!frustum.intersectsBox(area)) return false;
    // A clear corner is enough to suppress the event, even at the edge of the screen.
    if (lastProbe.equals(camera.position)) return unobstructed;
    lastProbe.copy(camera.position);
    unobstructed = probes.some((p) => {
      dir.subVectors(p, camera.position);
      ray.far = dir.length() - 0.1;
      ray.set(camera.position, dir.normalize());
      return ray.intersectObjects(occluders, false).length === 0;
    });
    return unobstructed;
  }
  function reset(i: Input) {
    pier.visible = seen = false;
    unseen = cooldown = scan = elapsed = changes = previousRoom = 0;
    nextPulse = 24;
    serial = i.pulse;
    radius.value = -50;
    lastEvent = "quiet";
    shadowTime = 99;
  }
  function tick(
    dt: number,
    camera: T.Camera,
    room: number,
    i: Input,
    ghostState: string,
    shift: number,
  ) {
    const level = i.intensity;
    camera.getWorldDirection(sight);
    elapsed += dt;
    cooldown -= dt;
    scan -= dt;
    shadowTime += dt;
    const active = !i.intro && i.mode !== "arrival";
    if (
      active &&
      level &&
      scan <= 0 &&
      cooldown <= 0 &&
      camera.position.distanceToSquared(center) < 400
    ) {
      const interval = i.quality === "LOW" ? 0.42 : 0.27;
      scan = interval;
      if (visible(camera)) {
        seen = true;
        unseen = 0;
      } else if (
        seen &&
        !margin.containsPoint(camera.position) &&
        i.mode === "walk"
      ) {
        unseen += interval;
        if (unseen >= 1.6 - level * 0.31) {
          pier.visible = !pier.visible;
          seen = false;
          cooldown = 26 - 5 * level;
          changes++;
          lastEvent = "blind spot";
          shadowTime = 0;
        }
      }
    }
    if (level === 0 || margin.containsPoint(camera.position)) unseen = 0;
    if (level === 0) shadowTime = 99;
    const entered = room !== previousRoom;
    previousRoom = room;
    if (
      active &&
      level &&
      entered &&
      shadowTime > 12 &&
      room === 0 &&
      sight.z < 0
    )
      shadowTime = 0;
    if (!i.pulseEnabled) radius.value = -50;
    else if (radius.value >= 0) {
      radius.value += dt * 8;
      if (radius.value > 58) radius.value = -50;
    }
    const scheduled =
      active &&
      level > 0 &&
      elapsed >= nextPulse &&
      (entered || ghostState === "REAPPEARING" || elapsed > nextPulse + 8);
    if (i.pulseEnabled && (serial !== i.pulse || scheduled)) {
      origin.value.copy(camera.position);
      radius.value = 0;
      nextPulse = elapsed + 58 - level * 11;
      lastEvent = "pulse";
      if (level > 1 && shadowTime > 8) shadowTime = 0;
    }
    serial = i.pulse;
    for (const frame of arches) {
      const alpha = Math.max(0.38 * shift, band(frame.position) * 0.84);
      frame.visible = alpha > 0.01;
      (
        frame.children[0] as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
      ).material.opacity = alpha;
      frame.rotation.z =
        shift * 0.14 * Math.sin(elapsed * 0.3 + frame.position.z);
    }
    for (const detail of world.disclosures) {
      const distance = detail.position.distanceTo(origin.value);
      const age = radius.value - distance;
      detail.visible = age >= 0 && age < 21;
      detail.material.opacity =
        T.MathUtils.smoothstep(age, 0, 2) *
        (1 - T.MathUtils.smoothstep(age, 16, 21));
    }
    for (const obj of world.interact) {
      if (obj.userData.labelHeight === undefined) continue;
      const strength = band(obj.position);
      obj.scale.setScalar(1 + strength * 0.22);
      obj.position.y = obj.userData.labelHeight + strength * 0.48;
      if (obj instanceof T.Mesh && obj.material instanceof T.MeshBasicMaterial)
        obj.material.color.setRGB(
          1 + strength * 2,
          1 + strength * 0.48,
          1 + strength * 0.63,
        );
    }
    return { changes, lastEvent, shadowTime: level ? shadowTime : 99 };
  }
  return {
    tick,
    reset,
    band,
    pier,
    blocks(x: number, z: number) {
      return (
        pier.visible &&
        x > area.min.x - 0.23 &&
        x < area.max.x + 0.23 &&
        z > area.min.z - 0.23 &&
        z < area.max.z + 0.23
      );
    },
  };
}
