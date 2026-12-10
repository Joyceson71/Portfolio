import * as T from "three";

// Cross-sections are measured from the hem upwards. Vary the longitudinal
// profile as well as the section radius so folds wrap around the entire body.
type Section = [number, number, number, number?, number?];
function loft(sections: Section[], folds: number, segments = 48) {
  const vertices: number[] = [],
    indices: number[] = [];
  sections.forEach(([y, rx, rz, cx = 0, cz = 0], j) => {
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const fold =
        1 + folds * (Math.sin(9 * a + y * 0.8) + 0.4 * Math.sin(17 * a - y));
      const rag =
        j === 0 ? folds * (Math.sin(7 * a) + Math.sin(11 * a) * 0.4) : 0;
      vertices.push(
        cx + rx * fold * Math.cos(a),
        y + rag,
        cz + rz * fold * Math.sin(a),
      );
      if (j) {
        const v = j * segments + i,
          n = j * segments + ((i + 1) % segments);
        indices.push(v - segments, v, n - segments, n - segments, v, n);
      }
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
export function spectralFigure() {
  const body = new T.Group(),
    head = new T.Group(),
    streamers = new T.Group();
  body.add(streamers);
  const material = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    uniforms: {
      time: { value: 0 },
      opacity: { value: 1 },
      intensity: { value: 1 },
    },
    vertexShader: `uniform float time; varying vec3 vN,vV,vP,vWorld; void main(){
      vec3 p=position;float hem=1.-smoothstep(.0,2.,p.y);
      p.x+=sin(time*.72+p.y*3.+p.z*6.)*.036*hem;
      p.z+=sin(time*.59+p.x*8.+p.y*2.)*.045*hem;
      vec4 mv=modelViewMatrix*vec4(p,1.);vP=p;vV=-mv.xyz;vN=normalMatrix*normal;
      vWorld=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float time,opacity,intensity;varying vec3 vN,vV,vP,vWorld;
    float hash(vec3 p) { return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
    float density(vec3 p) {
      vec3 i=floor(p), f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(
        mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
        mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
    }
    void main(){vec3 n=normalize(vN);float rim=pow(1.-abs(dot(n,normalize(vV))),1.5);
    float grain=fract(sin(dot(floor(vP*85.),vec3(12.9,78.2,33.1)))*43758.5);
    float veil=sin(vP.y*11.+sin(vP.x*16.)+vP.z*7.-time*.45);
    float edge=.22+.78*smoothstep(-.15,.55,vP.y+.12*veil+.12*grain);
    float pleat=.5+.5*sin(31.*atan(vP.z,vP.x)+1.9*sin(vP.y*2.)+vP.y*3.); float wool=.7+.23*pleat+.07*grain;float light=.17+.49*max(0.,dot(n,normalize(vec3(-.7,.8,.65))))+.38*rim;
    float cloud=density(vWorld*5.+vec3(0.,-time*.24,time*.11));
    float field=.48*smoothstep(.12,2.55,vWorld.y)+.52*cloud;
    float boundary=mix(1.02,-.09,smoothstep(0.,.84,opacity));
    float coverage=smoothstep(boundary,boundary+.14,field);
    float fracture=coverage*(1.-smoothstep(boundary+.14,boundary+.27,field));
    float distanceFade=exp(-.00145*dot(vV,vV));
    vec3 color=mix(vec3(.37,.48,.47),vec3(.85,.91,.84),light)*light*intensity*wool;
    color+=vec3(.19,.29,.27)*fracture*rim;
    gl_FragColor=vec4(color,opacity*coverage*distanceFade*edge*(.72+.23*pleat)*(.88+.12*rim));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
  });
  function piece(parent: T.Group, sections: Section[], folds: number) {
    const mesh = new T.Mesh(loft(sections, folds), material);
    parent.add(mesh);
    return mesh;
  }
  piece(
    body,
    [
      [0.02, 0.57, 0.36, 0, -0.13],
      [0.27, 0.51, 0.32],
      [0.68, 0.39, 0.29],
      [1.12, 0.31, 0.22],
      [1.43, 0.29, 0.19],
      [1.7, 0.34, 0.23],
      [1.91, 0.43, 0.22],
      [2.03, 0.46, 0.2],
      [2.12, 0.3, 0.16],
      [2.17, 0.12, 0.12],
    ],
    0.085,
  );
  const mantle = piece(
    body,
    [
      [1.51, 0.395, 0.27, 0, -0.026],
      [1.67, 0.44, 0.255],
      [1.87, 0.49, 0.245],
      [2.016, 0.46, 0.213],
      [2.12, 0.23, 0.155],
      [2.185, 0.14, 0.14],
    ],
    0.066,
  );
  mantle.rotation.z = -0.055;
  [-1, 1].forEach((s) => {
    const arm = piece(
      body,
      [
        [0.94, 0.065, 0.063, s * 0.52, 0.16],
        [1.05, 0.084, 0.08, s * 0.53, 0.14],
        [1.37, 0.12, 0.11, s * 0.51, 0.06],
        [1.57, 0.145, 0.13, s * 0.46],
        [1.93, 0.165, 0.16, s * 0.39],
        [2.02, 0.125, 0.14, s * 0.34],
      ],
      0.1,
    );
    arm.rotation.z = s * 0.025;
    piece(
      body,
      [
        [0.74, 0.05, 0.043, s * 0.52, 0.19],
        [0.85, 0.071, 0.055, s * 0.53, 0.19],
        [0.99, 0.058, 0.05, s * 0.52, 0.16],
      ],
      0.01,
    );
    for (let i = 0; i < 4; i++)
      piece(
        body,
        [
          [
            0.67 + 0.014 * Math.abs(i - 1),
            0.009,
            0.011,
            s * (0.485 + i * 0.023),
            0.203,
          ],
          [0.78, 0.015, 0.019, s * (0.485 + i * 0.023), 0.196],
        ],
        0.01,
      );
  });
  // Torn ribbons overlap the hem and follow the displaced outer mantle.
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2;
    const x = Math.cos(a),
      z = Math.sin(a);
    const strand = piece(
      streamers,
      [
        [-0.14 + 0.12 * Math.sin(k * 14), 0.012, 0.014, x * 0.6, z * 0.39],
        [0.24, 0.09, 0.04, x * 0.51, z * 0.35],
        [0.62, 0.11, 0.05, x * 0.4, z * 0.285],
        [1.12, 0.075, 0.04, x * 0.29, z * 0.22],
      ],
      0.12,
    );
    strand.rotation.y = 0.06 * Math.sin(a);
  }
  head.rotation.z = -.096; head.rotation.x=.105; head.position.y = 2.045;
  body.add(head);
  // Sculpt sockets, cheekbones, brow, nose and lips into one continuous face.
  const faceGeometry = new T.SphereGeometry(1, 56, 42);
  const vertices = faceGeometry.getAttribute("position");
  const bump = (
    x: number,
    y: number,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
  ) => Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
  for (let n = 0; n < vertices.count; n++) {
    const x = vertices.getX(n),
      y = vertices.getY(n),
      z = vertices.getZ(n);
    const side = Math.abs(x);
    const features =
      0.05 * bump(side, y, 0.42, 0.16, 0.25, 0.13) -
      0.046 * bump(side, y, 0.4, -0.035, 0.23, 0.13) +
      0.025 * bump(side, y, 0.53, -0.32, 0.22, 0.2) +
      0.068 * bump(x, y, 0, -0.14, 0.145, 0.38) +
      0.036 * bump(x, y, 0, -0.29, 0.19, 0.11) +
      0.021 * bump(x, y, 0, -0.56, 0.32, 0.09) -
      0.014 * bump(x, y, 0, -0.6, 0.28, 0.035);
    vertices.setXYZ(
      n,
      0.18 * x * (1 - 0.22 * Math.max(0, -y)),
      0.265 + y * 0.255,
      0.04 + 0.166 * z + features * Math.max(z, 0),
    );
  }
  faceGeometry.computeVertexNormals();
  const faceMaterial = new T.MeshStandardMaterial({
    color: 0x747c74,
    roughness: 0.92,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const face = new T.Mesh(faceGeometry, faceMaterial);
  head.add(face);
  // An open hood leaves the recessed face in shadow.
  const hood = new T.Mesh(
    new T.SphereGeometry(0.255, 40, 24, 0.62, Math.PI * 2 - 1.24, 0.02, 2.35),
    material,
  );
  hood.rotation.y = Math.PI / 2 - .19;
  hood.position.set(0, 0.3, -0.03);
  hood.scale.set(1, 1.28, 1);
  head.add(hood);
  const eyes = new T.MeshBasicMaterial({
    color: 0xabc6b7,
    transparent: true,
    opacity: 0.45,
  });
  for (const s of [-1, 1]) {
    const eye = new T.Mesh(new T.SphereGeometry(0.018, 8, 6), eyes);
    eye.scale.set(1, 0.35, 0.4);
    eye.position.set(s * 0.07, 0.252, 0.167);
    head.add(eye);
  }
  return { body, head, material, eyes, streamers, faceMaterial };
}
