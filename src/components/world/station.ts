import * as T from "three";
import { rooms } from "./plan";

function castStone() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!,
    pixels = g.createImageData(256, 256);
  let seed = 27;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      const i = (y * 256 + x) * 4;
      const n =
        107 +
        rand() * 40 +
        7 * Math.sin(x * 0.04 + Math.sin(y * 0.035)) +
        5 * Math.sin(y * 0.07);
      pixels.data.set([n + 3, n + 5, n, 255], i);
    }
  g.putImageData(pixels, 0, 0);
  for (let j = 0; j < 23; j++) {
    let x = rand() * 256,
      y = rand() * 256;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 9; k++) {
      x += rand() * 7 - 2;
      y += rand() * 7;
      g.lineTo(x, y);
    }
    g.strokeStyle = "rgba(30,36,34,.28)";
    g.lineWidth = rand() + 0.2;
    g.stroke();
  }
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
function inscription(text: string, width: number, height: number) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 144;
  const g = c.getContext("2d")!;
  g.fillStyle = "#182224";
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "#6f7771";
  g.lineWidth = 3;
  g.strokeRect(6, 6, 1012, 132);
  g.fillStyle = "#d5d6bc";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "500 66px Georgia";
  g.fillText(text, 512, 74, 960);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return new T.Mesh(
    new T.PlaneGeometry(width, height),
    new T.MeshBasicMaterial({ map }),
  );
}
export function buildStation() {
  const root = new T.Group(),
    shift = new T.Group(),
    wall = new T.Group();
  const stone = castStone(),
    cube = new T.BoxGeometry();
  const masonry = new T.MeshStandardMaterial({
    map: stone,
    color: 0x909993,
    roughness: 0.86,
  });
  const trim = new T.MeshStandardMaterial({
    map: stone,
    color: 0x637477,
    roughness: 0.64,
  });
  const iron = new T.MeshStandardMaterial({
    color: 0x263136,
    metalness: 0.38,
    roughness: 0.47,
  });
  const floor = new T.MeshStandardMaterial({
    map: stone,
    color: 0x7b8681,
    roughness: 0.48,
  });
  const lamp = new T.MeshBasicMaterial({ color: 0xc9d5bc });
  const amber = new T.MeshBasicMaterial({ color: 0xc6a981 });
  const batches = new Map<T.Material, T.Matrix4[]>(),
    dummy = new T.Object3D();
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: T.Material = masonry,
    angle = 0,
  ) {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(0, 0, angle);
    dummy.updateMatrix();
    const b = batches.get(m) || [];
    b.push(dummy.matrix.clone());
    batches.set(m, b);
  }
  const phase = { value: 0 },
    clock = { value: 0 };
  // Modulate the stone in world space so stains continue across modular blocks.
  for (const mat of [masonry, trim, floor]) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.worldPhase = phase;
      shader.uniforms.stationTime = clock;
      shader.vertexShader =
        "varying vec3 surfacePoint; uniform float worldPhase;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `
        vec4 architectural=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          architectural=instanceMatrix*architectural;
        #endif
        surfacePoint=(modelMatrix*architectural).xyz;
        transformed.y+=worldPhase*max(0.,surfacePoint.y-4.2)*(.42+.22*sin(surfacePoint.z*.81));
        transformed.x+=.025*worldPhase*sin(surfacePoint.z*2.+surfacePoint.y);
        #include <project_vertex>`,
        );
      shader.fragmentShader =
        "varying vec3 surfacePoint;uniform float worldPhase,stationTime;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `
        #include <color_fragment>
        vec3 w=surfacePoint;
        float patina=sin(w.z*2.3+sin(w.x*3.1))+sin(w.x*8.+w.y*.82+sin(w.z*3.));
        float stain=smoothstep(-1.9,.6,patina);
        float shadow=.68+.32*smoothstep(-.4,.8,sin(w.z*.78+w.y*.32+stationTime*.045));
        diffuseColor.rgb*=mix(vec3(.55,.62,.58),vec3(1.),stain)*shadow;
        float veil=sin(w.x*8.+w.y*4.+sin(w.z*6.)+stationTime*.24);
        float transition=4.*worldPhase*(1.-worldPhase);
        if(veil>1.-transition*.12 && sin(w.z*10.+w.y*7.)>.2)discard;
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.65,1.18,1.26),worldPhase);
      `,
        );
    };
  }
  // A barrel roof on stepped piers. Individual voussoirs show each rib in silhouette.
  for (let z = 16; z >= -28; z -= 4) {
    for (const s of [-1, 1]) {
      const door = [2, -10, -22].some((center) => Math.abs(center - z) < 3);
      if (!door) box(s * 5, 3.0, z, 0.6, 6, 3.98);
      box(s * 5, 5.15, z, 0.68, 1.7, 4);
      for (const [y, w, h] of [
        [0.16, 0.86, 0.32],
        [0.48, 0.7, 0.32],
        [2.2, 0.54, 3.2],
        [3.95, 0.74, 0.28],
        [4.18, 0.95, 0.22],
      ]) {
        box(s * 4.78, y, z - 1.96, w, h, 0.74, trim);
      }
      box(s * 4.79, 4.35, z, 0.48, 0.16, 4.05, iron);
      box(s * 4.72, 1.05, z - 1.96, 0.74, 0.1, 0.86, iron);
    }
    for (let k = 0; k < 24; k++) {
      const a = ((k + 0.5) * Math.PI) / 24;
      box(
        4.76 * Math.cos(a),
        4.18 + 2.46 * Math.sin(a),
        z - 1.96,
        0.71,
        0.4,
        0.68,
        trim,
        Math.atan2(2.46 * Math.cos(a), -4.76 * Math.sin(a)),
      );
      box(
        4.99 * Math.cos(a),
        4.3 + 2.63 * Math.sin(a),
        z,
        0.73,
        0.27,
        4.04,
        masonry,
        Math.atan2(2.63 * Math.cos(a), -4.99 * Math.sin(a)),
      );
    }
    // Broken clerestory grilles, lamps and two cable runs.
    if (z % 8 === 0) {
      box(4.62, 3.45, z, 0.06, 1.72, 1.31, lamp);
      for (let k = 0; k < 6; k++)
        box(4.55, 3.45, z - 0.6 + k * 0.24, 0.13, 1.8, 0.045, iron);
      box(4.55, 3.4, z, 0.14, 0.07, 1.39, iron);
    }
    box(-4.53, 3.23, z, 0.11, 0.1, 4.03, iron);
    box(-4.54, 3.42, z, 0.09, 0.09, 4.03, iron);
  }
  for (let x = -4; x <= 4; x += 2)
    for (let z = -28; z <= 16; z += 2) {
      box(x, -0.13 + Math.sin(x * 9 + z) * 0.017, z, 1.985, 0.24, 1.983, floor);
    }
  for (const s of [-1, 1]) box(s * 3.65, 0.008, -6, 0.035, 0.012, 44, iron);
  // Timber waiting benches, loose coping stones and sagging conduit.
  for (const z of [11, -5, -17]) {
    for (const y of [0.48, 0.82, 1.02])
      box(-3.87, y, z, y === 0.48 ? 0.71 : 0.13, 0.12, 2.9, iron);
    for (const dz of [-1.08, 1.08])
      box(-3.86, 0.24, z + dz, 0.44, 0.48, 0.13, trim);
  }
  for (let n = 0; n < 56; n++) {
    const z = 14 - ((n * 19) % 43),
      x = (n % 2 ? -1 : 1) * (3.5 + 0.6 * Math.sin(n * 71.7));
    box(
      x,
      0.04,
      z,
      0.07 + 0.18 * Math.abs(Math.sin(n)),
      0.07,
      0.24,
      trim,
      0.13 * Math.sin(n),
    );
  }
  for (let z = 14; z > -28; z -= 8) {
    const path = new T.CatmullRomCurve3([
      new T.Vector3(-4.4, 4.3, z),
      new T.Vector3(-1.4, 3.95, z - 1.2),
      new T.Vector3(2.7, 5.3, z - 2),
    ]);
    root.add(new T.Mesh(new T.TubeGeometry(path, 16, 0.023, 5, false), iron));
  }
  const lights: T.PointLight[] = [];
  const interact: T.Object3D[] = [];
  function plaque(
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    rotation = 0,
    id?: number,
  ) {
    const p = inscription(text, w, h);
    p.position.set(x, y, z);
    p.rotation.y = rotation;
    root.add(p);
    if (id !== undefined) {
      p.userData.room = id;
      interact.push(p);
    }
    return p;
  }
  rooms.slice(1, 7).forEach((r, i) => {
    const s = Math.sign(r.x),
      back = i === 0 ? 18.5 : 16.2,
      width = back - 4.9,
      center = (s * (back + 4.9)) / 2;
    box(center, -0.18, r.z, width, 0.34, 11, floor);
    box(center, 5.6, r.z, width, 0.28, 11);
    for (const d of [-5.55, 5.55]) box(center, 2.7, r.z + d, width, 5.6, 0.24);
    box(s * back, 2.7, r.z, 0.28, 5.6, 11);
    for (const dz of [-3.65, 3.65]) box(s * 5, 2.18, r.z + dz, 0.62, 4.36, 3.3);
    box(s * 4.6, 3.79, r.z, 0.48, 0.22, 4.4, trim);
    plaque(
      r.name.toUpperCase(),
      s * 4.59,
      4.07,
      r.z,
      3.9,
      0.55,
      (-s * Math.PI) / 2,
      i + 1,
    );
    plaque(
      [
        "G H O S T   O S",
        "L U N A",
        "K I N G S   L M S",
        "Q U I Z   A R E N A",
        "S M A R T B I Z",
        "E X H I B I T I O N",
      ][i],
      s * (back - 0.19),
      i === 0 ? 1.83 : 3.3,
      r.z,
      6.1,
      1,
      (-s * Math.PI) / 2,
      i + 1,
    );
    box(s * (back - 1), 0.38, r.z, 1.85, 0.74, 5.4, trim);
    if (i === 0) {
      // Layered architecture cutaway below the emblem
      for (let j = 0; j < 4; j++)
        box(
          s * (back - 1.4),
          1 + j * 0.35,
          r.z,
          2 - j * 0.22,
          0.11,
          4.4 - j * 0.63,
          j === 3 ? amber : iron,
        );
    } else if (i === 2) {
      for (const dz of [-3.5, 2.8])
        for (let j = 0; j < 4; j++) {
          box(r.x, 1 + j * 0.72, r.z + dz, 6, 0.09, 1, iron);
          for (let b = 0; b < 15; b++)
            box(
              r.x - 2.8 + b * 0.38,
              1.26 + j * 0.72,
              r.z + dz,
              0.24,
              0.46 + 0.09 * Math.sin(b),
              0.66,
              trim,
            );
        }
    } else if (i === 4) {
      for (let j = 0; j < 3; j++)
        box(r.x + s * 1.8, 1.5, r.z + (j - 1) * 1.8, 0.55, 1.75, 1.56, trim);
    } else if (i === 5) {
      for (let j = 0; j < 3; j++)
        box(r.x + s * 1.8, 0.8, r.z + (j - 1) * 2.2, 1.3, 1.6, 1.3, trim);
    }
    const labels = [
      ["ARCH LINUX", "HYPRLAND", "ARCHISO"],
      ["SPEECH", "MODEL", "VOICE"],
      ["COURSES", "ASSIGNMENTS", "ATTENDANCE"],
      ["ENTRY", "SESSION", "RESULTS"],
      ["INVOICE", "OCR", "WORKSPACE"],
      ["HACKQUEST", "J-RICE", "WEB PLUS SECURITY", "PORTFOLIO"],
    ][i];
    labels.forEach((text, n) => {
      const dz = (n - (labels.length - 1) / 2) * 1.88;
      const offset = i === 2 ? 3.8 : 2.65;
      const obj = plaque(
        text,
        r.x + s * offset,
        1.25,
        r.z + dz,
        1.65,
        0.29,
        (-s * Math.PI) / 2,
        i + 1,
      );
      obj.userData.node = n;
      box(r.x + s * (offset + 0.14), 0.64, r.z + dz, 0.3, 1.26, 0.09, iron);
    });
    const light = new T.PointLight(i === 1 ? 0x9ebfbc : 0xd2c0a1, 70, 17, 2);
    light.position.set(r.x, 3.9, r.z);
    lights.push(light);
    root.add(light);
  });
  // A shutter splits to reveal the projection booth.
  box(0, -0.18, -33, 5, 0.32, 11, floor);
  box(-2.6, 2.4, -33, 0.28, 5, 11);
  box(2.6, 2.4, -33, 0.28, 5, 11);
  box(0, 2.4, -38.3, 5.5, 5, 0.28);
  box(-3.6, 2.4, -28, 3.2, 5, 0.48);
  box(3.6, 2.4, -28, 3.2, 5, 0.48);
  const slab = new T.Mesh(cube, trim);
  slab.scale.set(4, 5, 0.48);
  slab.position.set(0, 2.5, -28);
  wall.add(slab);
  root.add(wall, shift);
  plaque("PROJECTION  /  ENGINE", 0, 2.2, -38.1, 4, 0.65, 0, 7);
  const emblem = new T.TextureLoader().load("/world/ghostos-emblem.png");
  emblem.colorSpace = T.SRGBColorSpace;
  const seal = new T.Mesh(
    new T.PlaneGeometry(2.8, 2.8),
    new T.MeshBasicMaterial({
      map: emblem,
      transparent: true,
      depthWrite: false,
    }),
  );
  seal.position.set(-18.29, 3.44, 2);
  seal.rotation.y = Math.PI / 2;
  seal.userData.room = 1;
  root.add(seal);
  interact.push(seal);
  // The scope reads the same phase that deforms the ribs and lifts the shutter.
  const scope = new T.Mesh(
    new T.PlaneGeometry(3.6, 1.35),
    new T.ShaderMaterial({
      uniforms: { t: clock, phase },
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform float t,phase;void main(){
    float signal=.5+.19*sin(v.x*18.-t*1.5)+phase*.12*sin(v.x*37.+t);
    float trace=exp(-abs(v.y-signal)*95.);
    float grid=step(.97,fract(v.x*20.))+step(.97,fract(v.y*8.));
    gl_FragColor=vec4(vec3(.025,.042,.043)+grid*.035+trace*vec3(.48,.75,.66),1.);}`,
    }),
  );
  scope.position.set(0, 3.35, -38.08);
  scope.userData.room = 7;
  root.add(scope);
  interact.push(scope);
  const interactives: T.Mesh[] = [];
  function exhibit(
    geo: T.BufferGeometry,
    id: number,
    x: number,
    y: number,
    z: number,
    m: T.Material,
  ) {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    o.userData.room = id;
    root.add(o);
    interact.push(o);
    interactives.push(o);
    return o;
  }
  const luna = new T.MeshBasicMaterial({
    color: 0xafcfca,
    wireframe: true,
    transparent: true,
    opacity: 0.54,
  });
  exhibit(
    new T.TorusKnotGeometry(0.85, 0.22, 144, 12, 2, 5),
    2,
    13.1,
    2.1,
    2,
    luna,
  );
  for (let i = 0; i < 3; i++) {
    const o = exhibit(
      new T.OctahedronGeometry(0.4),
      4,
      12 + i * 0.85,
      1.6 + 0.4 * Math.sin(i),
      -12 + i * 2,
      luna,
    );
    o.userData.node = i;
  }
  for (let i = 0; i < 10; i++) {
    const m = new T.Mesh(cube, trim);
    m.scale.set(0.48 + (i % 3) * 0.27, 0.16, 0.9);
    m.position.set(Math.sin(i * 1.8) * 3, 1 + (i % 4) * 0.67, 8 - i * 4);
    shift.add(m);
  }
  batches.forEach((matrices, mat) => {
    const mesh = new T.InstancedMesh(cube, mat, matrices.length);
    matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    root.add(mesh);
  });
  // Backlit mist catches a narrow shaft from each surviving upper window.
  const shaftMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { t: { value: 0 } },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform float t;void main(){float a=sin(3.14159*v.x)*pow(v.y,1.6)*smoothstep(1.,.84,v.y);gl_FragColor=vec4(.65,.75,.67,a*(.09+.035*sin(v.x*32.+t*.15)));}`,
  });
  for (let z = 8; z >= -24; z -= 8) {
    const beam = new T.Mesh(new T.PlaneGeometry(2.9, 8.9), shaftMat);
    beam.position.set(2.3, 3.1, z);
    beam.rotation.z = -0.72;
    root.add(beam);
  }
  for (const [x, z] of [
    [3, 7],
    [-3, -4],
    [3, -18],
    [0, -32],
  ]) {
    const light = new T.PointLight(0xe4ede2, 100, 21, 2);
    light.position.set(x, 4.1, z);
    lights.push(light);
    root.add(light);
  }
  return {
    root,
    wall,
    shift,
    interact,
    interactives,
    shaftMat,
    phase,
    clock,
    lights,
  };
}
