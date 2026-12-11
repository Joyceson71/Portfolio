import * as T from "three";

// Build the two hero installations only when the visitor reaches their bay.
export function chambers(root: T.Group, targets: T.Object3D[]) {
  const operating = new T.Group(),
    intelligence = new T.Group();
  operating.position.set(-15, 2.92, 2);
  intelligence.position.set(14.32, 2.86, 2);
  root.add(operating, intelligence);
  const orbit = new T.Group(),
    signals: T.Mesh[] = [];
  const crystal = new T.MeshStandardMaterial({
    color: 0xffe7ea,
    metalness: 0.52,
    roughness: 0.31,
    emissive: 0x540012,
  });
  const filament = new T.MeshBasicMaterial({
    color: 0xff6b7a,
    transparent: true,
    opacity: 0.66,
  });
  const unit = new T.BoxGeometry();
  function target(mesh: T.Mesh, room: number, node: number) {
    mesh.userData = { room, node };
    targets.push(mesh);
    return mesh;
  }
  function ghostOS() {
    const emblem = new T.TextureLoader().load("/world/ghostos-emblem.png");
    emblem.colorSpace = T.SRGBColorSpace;
    const seal = target(
      new T.Mesh(
        new T.PlaneGeometry(3.08, 3.08),
        new T.MeshBasicMaterial({
          map: emblem,
          transparent: true,
          depthWrite: false,
          color: 0xffe7ea,
        }),
      ),
      1,
      0,
    );
    seal.rotation.y = Math.PI / 2;
    operating.add(seal, orbit);
    for (let n = 0; n < 24; n++) {
      const a = (n * Math.PI) / 12;
      const slab = target(
        new T.Mesh(unit, n % 4 ? crystal : filament),
        1,
        n % 3,
      );
      slab.scale.set(0.14 + (n % 3) * 0.17, 0.084, 0.36);
      slab.position.set(
        -0.28 + 0.22 * Math.sin(a * 3),
        1.76 * Math.cos(a),
        1.76 * Math.sin(a),
      );
      slab.rotation.x = a;
      orbit.add(slab);
    }
    for (let j = 0; j < 3; j++) {
      const cutaway = target(
        new T.Mesh(unit, j === 1 ? filament : crystal),
        1,
        j,
      );
      cutaway.scale.set(1.6 - j * 0.24, 0.074, 4 - j * 0.68);
      cutaway.position.set(0.45, -2.49 + j * 0.27, 0);
      operating.add(cutaway);
    }
  }
  function luna() {
    const point = new T.IcosahedronGeometry(0.136, 1);
    for (let j = 0; j < 6; j++) {
      const path = [];
      for (let n = 0; n <= 60; n++) {
        const a = (n / 60) * Math.PI * 2,
          b = (j * Math.PI) / 3 + 0.43 * Math.sin(3 * a);
        path.push(
          new T.Vector3(
            1.48 * Math.cos(a) * Math.sin(b),
            1.47 * Math.sin(a),
            1.48 * Math.cos(a) * Math.cos(b),
          ),
        );
      }
      const curve = new T.CatmullRomCurve3(path);
      const wire = target(
        new T.Mesh(new T.TubeGeometry(curve, 72, 0.012, 4, false), filament),
        2,
        j,
      );
      const signal = target(new T.Mesh(point, crystal), 2, j);
      signal.userData.path = curve;
      signals.push(signal);
      intelligence.add(wire, signal);
    }
    const lattice = target(
      new T.Mesh(
        new T.IcosahedronGeometry(0.61, 2),
        new T.MeshBasicMaterial({
          color: 0xffe7ea,
          wireframe: true,
          transparent: true,
          opacity: 0.31,
        }),
      ),
      2,
      1,
    );
    intelligence.add(lattice);
  }
  function tick(t: number, cam: T.Vector3, pulse: (v: T.Vector3) => number) {
    operating.visible = cam.distanceToSquared(operating.position) < 256;
    intelligence.visible = cam.distanceToSquared(intelligence.position) < 225;
    if (operating.visible && !operating.children.length) ghostOS();
    if (intelligence.visible && !intelligence.children.length) luna();
    if (operating.visible) {
      orbit.rotation.x = t * 0.144;
      operating.position.y = 3.08 + 0.08 * Math.sin(t * 0.64);
    }
    if (intelligence.visible) {
      intelligence.rotation.y = t * 0.14;
      signals.forEach((s, j) =>
        s.userData.path.getPoint((t * 0.12 + j / 6) % 1, s.position),
      );
    }
    filament.opacity =
      0.58 +
      0.4 * Math.max(pulse(operating.position), pulse(intelligence.position));
  }
  return {
    tick,
    dispose() {
      unit.dispose();
      crystal.dispose();
      filament.dispose();
    },
  };
}
