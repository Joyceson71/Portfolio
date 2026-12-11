import * as T from "three";

// Cast a soft-edged, bodyless profile directly onto the intact concourse wall.
export function wallShadow(root: T.Group) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.filter = "blur(6px)";
  g.fillStyle = "white";
  g.fill(
    new Path2D(
      "M46 509 Q92 377 77 255 L62 343 Q38 356 42 325 L58 152 Q61 127 105 114 L109 94 Q82 53 105 28 Q142 1 162 38 L158 78 L144 104 L146 117 Q190 126 193 159 L214 323 Q216 358 195 342 L170 228 Q162 364 209 509Z",
    ),
  );
  const map = new T.CanvasTexture(c);
  const mat = new T.MeshBasicMaterial({
    map,
    color: 0x050103,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -3,
  });
  const projection = new T.Mesh(new T.PlaneGeometry(1.4, 2.96), mat);
  projection.rotation.y = -Math.PI / 2;
  projection.position.set(4.68, 1.5, 8);
  const memory = new T.Mesh(new T.PlaneGeometry(1.14, 2.95), mat.clone());
  memory.position.set(-1.6, 1.48, -14);
  const double = memory.clone();
  double.material = mat.clone();
  // Face the reflected camera across the aisle, not the far end of the hall.
  double.position.set(-2.38, 1.57, 6.65);
  double.rotation.y = -1.12;
  double.material.color.setHex(0xffb7c0);
  double.material.fog = false;
  double.visible = false;
  root.add(projection, memory, double);
  return {
    double,
    update(t: number, shift: number, wave: number, level: number) {
      projection.visible = t < 6;
      projection.position.z = 6.87 + (2.21 * t) / 6;
      mat.opacity = 0.86 * Math.sin(Math.PI * Math.min(1, t / 6));
      memory.visible = level > 0 && (shift > 0.02 || wave > 0.03);
      memory.material.opacity = 0.88 * Math.max(shift, wave);
      double.material.opacity = level > 0 ? 0.83 : 0;
    },
    memory,
  };
}
