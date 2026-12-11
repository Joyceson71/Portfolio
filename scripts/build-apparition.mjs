// Run with Node. The only external anatomy is the credited Infinite head scan.
import * as T from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { MeshoptSimplifier } from "meshoptimizer";
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const root = new T.Group();
root.name = "TheWitness";
function joint(name, parent, x, y, z) {
  const bone = new T.Bone();
  bone.name = name;
  bone.position.set(x, y, z);
  parent.add(bone);
  return bone;
}
const pelvis = joint("Pelvis", root, 0, 1, 0);
const spine = joint("Spine", pelvis, 0, 0.38, 0);
const head = joint("Head", spine, 0, 0.53, 0);
const cloth = new T.MeshStandardMaterial({
  name: "Silk",
  color: 0x827780,
  roughness: 0.72,
  side: T.DoubleSide,
});
const skin = new T.MeshStandardMaterial({
  name: "Porcelain",
  color: 0xffe7ea,
  vertexColors: true,
  roughness: 0.8,
});
const ash = new T.MeshStandardMaterial({
  name: "Fingers",
  color: 0xd9bbc3,
  roughness: 0.84,
});
function mesh(parent, geo, mat, name) {
  const part = new T.Mesh(geo, mat);
  part.name = name;
  parent.add(part);
  return part;
}
// Multisection surfaces, with a swept back train and uneven, split selvedges.
function cut(rows, segments, folds = 0) {
  const points = [],
    indices = [];
  rows.forEach(([y, x, z, w, d], j) => {
    for (let i = 0; i < segments; i++) {
      const a = (i * Math.PI * 2) / segments,
        k = j * segments + i,
        next = j * segments + ((i + 1) % segments);
      const f =
        1 +
        folds * (Math.sin(13 * a + y * 2) + 0.44 * Math.sin(21 * a - y * 3));
      points.push(
        x + w * f * Math.sin(a),
        y +
          folds *
            Math.max(0, 0.8 - y) *
            (Math.sin(9 * a) + 0.7 * Math.sin(14 * a)),
        z + d * f * Math.cos(a),
      );
      if (j)
        indices.push(
          k - segments,
          next - segments,
          k,
          k,
          next - segments,
          next,
        );
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
function bind(g, bones, weight, name) {
  const joints = [],
    weights = [];
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const w = weight(p.getY(i));
    joints.push(0, 1, 0, 0);
    weights.push(1 - w, w, 0, 0);
  }
  g.setAttribute("skinIndex", new T.Uint16BufferAttribute(joints, 4));
  g.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
  const part = new T.SkinnedMesh(g, cloth);
  part.name = name;
  root.add(part);
  root.updateMatrixWorld(true);
  part.bind(new T.Skeleton(bones));
}
bind(
  cut(
    [
      [-0.12, -0.14, -0.6, 0.64, 0.49],
      [0.11, -0.08, -0.42, 0.55, 0.42],
      [0.35, -0.04, -0.22, 0.44, 0.36],
      [0.58, -0.02, -0.105, 0.37, 0.29],
      [0.82, 0, -0.04, 0.32, 0.23],
      [1.02, 0, 0, 0.284, 0.204],
      [1.2, 0, 0, 0.224, 0.167],
      [1.4, 0, -0.014, 0.242, 0.17],
      [1.56, 0, -0.014, 0.295, 0.193],
      [1.68, 0, -0.02, 0.32, 0.16],
      [1.745, 0, -0.02, 0.283, 0.134],
      [1.795, 0, 0, 0.123, 0.112],
      [1.87, 0, 0, 0.092, 0.09],
    ],
    80,
    0.091,
  ),
  [pelvis, spine],
  (y) => T.MathUtils.smoothstep(y, 1.02, 1.55),
  "Train",
);
// The outer layer falls diagonally from the left shoulder into separated strips.
const silk = new T.MeshStandardMaterial({
  name: "Gauze",
  color: 0x493c48,
  side: T.DoubleSide,
  roughness: 0.93,
});
for (let i = 0; i < 19; i++) {
  const a = (i / 19) * Math.PI * 2;
  const fall = 0.42 + 0.36 * Math.sin(i * 17.3);
  const strip = [];
  for (let j = 0; j <= 16; j++) {
    const u = j / 16,
      h = 1.76 - u * (1.68 - fall),
      angle = a + 0.43 * Math.sin(u * 3.65) + 0.38 * u;
    const width = 0.225 + 0.12 * Math.sin(u * 4.1) + u * u * 0.44;
    const x = width * Math.sin(angle) - u * u * 0.24;
    const z = (width * 0.63 + 0.027) * Math.cos(angle) - u * u * 0.16;
    strip.unshift([h, x, z, 0.048 * (1 - u * 0.96), 0.024 * (1 - u * 0.77)]);
  }
  mesh(spine, cut(strip, 6), silk, "Tatter" + i).position.y = -1.38;
}
// Uneven, swept-back locks leave the scarred face exposed.
const hair = new T.MeshStandardMaterial({
  name: "Hair",
  color: 0x281e28,
  roughness: 0.84,
  side: T.DoubleSide,
});
for (let i = 0; i < 38; i++) {
  const a = 0.92 + (4.44 * i) / 37,
    rows = [];
  const length = 0.34 + 0.44 * (0.5 + 0.5 * Math.sin(i * 51.81));
  for (let k = 0; k <= 14; k++) {
    const u = k / 14,
      theta = a + 0.085 * Math.sin(i + u * 9);
    const spread = Math.min(1, Math.sqrt(u * 3.9));
    const r = (0.17 + 0.008 * Math.sin(37 * i) + u * u * 0.086) * spread;
    rows.unshift([
      0.343 - length * u,
      r * Math.sin(theta) - 0.037 * u * u,
      r * 1.02 * Math.cos(theta) - 0.024 - 0.134 * u * u,
      0.034 * (1 - u * 0.97),
      0.027 * (1 - u * 0.95),
    ]);
  }
  mesh(head, cut(rows, 6), hair, "Lock" + i);
}
for (const s of [-1, 1]) {
  const side = s < 0 ? "Left" : "Right";
  const arm = joint(side + "Arm", spine, s * 0.293, 0.29, -0.02);
  const elbow = joint(side + "Elbow", arm, s * 0.082, -0.39, 0.008);
  const hand = joint(side + "Hand", elbow, s * 0.048, -0.365, 0.126);
  bind(
    cut(
      [
        [0.887, s * 0.425, 0.114, 0.068, 0.063],
        [1.02, s * 0.402, 0.061, 0.073, 0.075],
        [1.21, s * 0.383, -0.012, 0.092, 0.092],
        [1.3, s * 0.375, -0.012, 0.086, 0.099],
        [1.56, s * 0.333, -0.023, 0.098, 0.109],
        [1.68, s * 0.293, -0.02, 0.11, 0.107],
        [1.747, s * 0.27, -0.015, 0.07, 0.082],
        [1.759, s * 0.27, -0.015, 0.012, 0.025],
      ],
      32,
      0.067,
    ),
    [arm, elbow],
    (y) => 1 - T.MathUtils.smoothstep(y, 1.19, 1.39),
    side + "Sleeve",
  );
  mesh(
    hand,
    cut(
      [
        [-0.113, 0, 0, 0.047, 0.02],
        [-0.08, 0, 0, 0.057, 0.029],
        [-0.037, 0, 0, 0.049, 0.03],
        [0.045, 0, 0, 0.041, 0.033],
      ],
      16,
    ),
    ash,
    "Palm" + side,
  );
  for (let i = 0; i < 5; i++) {
    const digit = joint(
      side + "Digit" + i,
      hand,
      s * (i - 1.5) * 0.024,
      i === 4 ? -0.038 : -0.098,
      0,
    );
    const l = [0.101, 0.119, 0.111, 0.087, 0.079][i];
    digit.rotation.z = (i === 4 ? 0.64 : (i - 1.5) * 0.089) * s;
    mesh(
      digit,
      cut(
        [
          [-l, 0, 0.034, 0.001, 0.001],
          [-l + 0.009, 0, 0.031, 0.009, 0.009],
          [-l * 0.61, 0, 0.011, 0.011, 0.011],
          [-l * 0.34, 0, 0.004, 0.012, 0.012],
          [0, 0, 0, 0.013, 0.014],
        ],
        9,
      ),
      ash,
      side + "Tip" + i,
    );
  }
}

for (const [parent, mat] of [
  [head, hair],
  [spine, silk],
]) {
  const parts = parent.children.filter((o) => o.material === mat);
  const geo = mergeGeometries(
    parts.map((o) => o.geometry.translate(0, o.position.y, 0)),
  );
  parent.remove(...parts);
  mesh(parent, geo, mat, mat.name);
}
const source = new URL("./model-sources/infinite-head/", import.meta.url);
const bytes = await readFile(new URL("LeePerrySmith.glb", source));
const scan = await new GLTFLoader().parseAsync(
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  "",
);
const face = scan.scene.children[0].geometry;
const pixels = await sharp(await readFile(new URL("Map-COL.jpg", source)))
  .resize(512, 512)
  .removeAlpha()
  .raw()
  .toBuffer();
const pos = face.attributes.position,
  uv = face.attributes.uv,
  colors = [];
for (let i = 0; i < pos.count; i++) {
  const px = pos.getX(i),
    py = pos.getY(i),
    pz = pos.getZ(i);
  const x = (px + 0.09) * 0.082,
    y = py * 0.092 - 0.039,
    z = pz * 0.083 - 0.023;
  const dip = (cx, cy, w, h) =>
    Math.exp(-(((Math.abs(x) - cx) / w) ** 2 + ((y - cy) / h) ** 2)) *
    T.MathUtils.smoothstep(z, 0.04, 0.13);
  const socket = dip(0.055, 0.116, 0.038, 0.024),
    hollow = dip(0.087, 0.042, 0.033, 0.041);
  const j =
    3 *
    (Math.floor(uv.getX(i) * 511) + 512 * Math.floor((1 - uv.getY(i)) * 511));
  const value =
    (0.25 + pixels[j + 1] / 340) *
    (1 - 0.995 * socket) ** 2 *
    (1 - 0.39 * hollow) *
    (1 - 0.57 * dip(0, -0.014, 0.05, 0.012));
  colors.push(value, value, value);
  const neck = T.MathUtils.smoothstep(py, -2, -0.65);
  pos.setXYZ(
    i,
    x * (0.21 + 0.79 * neck),
    py < -0.65 ? -0.099 + (py + 0.65) * 0.036 : y,
    z * (0.43 + 0.57 * neck) - 0.015 * socket - 0.012 * hollow,
  );
}
face.deleteAttribute("uv");
face.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
face.computeVertexNormals();
mesh(head, face, skin, "Portrait");
await MeshoptSimplifier.ready;
// One set of scanned vertices, three index buffers. Preserve the close-up
// portrait but avoid submitting thousands of subpixel triangles from afar.
for (const [name, count] of [
  ["Midrange", 4800],
  ["Distant", 1300],
]) {
  const [indices] = MeshoptSimplifier.simplify(
    new Uint32Array(face.index.array),
    pos.array,
    3,
    count * 3,
    0.06,
  );
  const lod = new T.BufferGeometry();
  for (const [key, attribute] of Object.entries(face.attributes))
    lod.setAttribute(key, attribute);
  lod.setIndex(Array.from(indices));
  mesh(head, lod, skin, name);
}
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.();
  }
};
const glb = await new GLTFExporter().parseAsync(root, { binary: true });
await writeFile(
  new URL("../public/models/witness.glb", import.meta.url),
  Buffer.from(glb),
);
console.log(glb.byteLength, "bytes");
