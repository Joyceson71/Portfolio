import * as T from "three";

// Integrate a shallow, drifting volume along each view ray up to the stone.
// No offscreen depth pass or fog drawn through walls.
export function stoneAir(
  materials: T.MeshStandardMaterial[],
  phase: T.IUniform<number>,
  clock: T.IUniform<number>,
) {
  const origin = { value: new T.Vector3() },
    radius = { value: -50 };
  const samples = { value: 2 };
  for (const mat of materials) {
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        worldPhase: phase,
        stationTime: clock,
        origin,
        radius,
        samples,
      });
      shader.vertexShader =
        "varying vec3 surfacePoint; uniform float worldPhase;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `
        vec4 blockPoint=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          blockPoint=instanceMatrix*blockPoint;
        #endif
        surfacePoint=(modelMatrix*blockPoint).xyz;
        float arch=worldPhase*smoothstep(3.8,7.,surfacePoint.y);
        transformed.y+=arch*(.38+.26*sin(surfacePoint.z*.81));
        transformed.x+=.17*arch*sin(surfacePoint.z*.6+surfacePoint.y);
        #include <project_vertex>`,
        );
      shader.fragmentShader =
        `
        varying vec3 surfacePoint;
        uniform float worldPhase,stationTime,radius;
        uniform vec3 origin;
        uniform int samples;
      ` +
        shader.fragmentShader
          .replace(
            "#include <color_fragment>",
            `
        #include <color_fragment>
        vec3 w=surfacePoint;
        float patina=sin(w.z*2.3+sin(w.x*3.1))+sin(w.x*8.+w.y*.82+sin(w.z*3.));
        float shadow=.63+.37*smoothstep(-.4,.8,sin(w.z*.78+w.y*.32+stationTime*.19));
        diffuseColor.rgb*=mix(vec3(.41,.34,.38),vec3(1.),smoothstep(-1.9,.6,patina))*shadow;
        if(worldPhase>.001 && worldPhase<.999) {
          float veil=sin(w.x*8.+w.y*4.+sin(w.z*6.)+stationTime*.24);
          if(veil>1.-worldPhase*(1.-worldPhase)*.54 && sin(w.z*10.+w.y*7.)>.2) discard;
        }
      `,
          )
          .replace(
            "#include <opaque_fragment>",
            `
        vec3 path=w-cameraPosition;
        // Above the mist the extinction is negligible. Integrate the vertical
        // exponential once, then sample lateral drift near the dense end.
        if(min(w.y,cameraPosition.y)<2.45) {
          float h0=max(cameraPosition.y,0.)*2.7;
          float h1=max(w.y,0.)*2.7;
          float density=abs(h1-h0)<.015 ? exp(-h1) : (exp(-h0)-exp(-h1))/(h1-h0);
          float mist=0.;
          int taps=samples;
          for(int i=0;i<3;i++){
            if(i>=taps) break;
            float f=(float(i)+.5)/float(taps);
            vec2 p=w.xz-path.xz*f*f;
            float billow=sin(p.y*1.53+p.x*.74+stationTime*.34);
            float drift=sin(p.x*1.73+sin(p.y*.77+stationTime*.27)+billow*.85);
            mist+=.62+.21*billow+.17*drift;
          }
          float haze=1.-exp(-mist*density*min(length(path),32.)*.19/float(taps));
          outgoingLight=mix(outgoingLight,vec3(.19,.013,.028),haze);
        }
        if(radius>=0. || worldPhase>.001) {
          float crest=1.-smoothstep(0.,1.75,abs(distance(w,origin)-radius));
          float seams=smoothstep(.86,.99,sin(w.z*8.+w.y*9.+patina))*smoothstep(.24,.86,sin(w.z*1.4+w.x*.9+w.y*.8));
          outgoingLight+=crest*(.13+.39*seams)*vec3(.95,.029,.069);
          outgoingLight+=worldPhase*vec3(.13,.004,.018)*seams*.54;
        }
        #include <opaque_fragment>`,
          );
    };
  }
  return { origin, radius, samples };
}

function softMap() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!,
    gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [k, a] of [
    [0, 1],
    [0.22, 0.53],
    [0.53, 0.13],
    [1, 0],
  ])
    gradient.addColorStop(k, "rgba(255,255,255," + a + ")");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}

export function atmosphere(root: T.Group) {
  const halo = softMap();
  const glints: T.Sprite[] = [];
  // Only the broken clerestory and distant openings scatter light.
  for (const [x, y, z, size] of [
    [0, 3.2, -25, 15],
    [4.48, 3.6, 8, 5],
    [4.48, 3.6, 0, 6],
    [-3.6, 5, -9, 7],
    [0.35, 4.7, 3, 6],
  ]) {
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color: 0xd4193c,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
    glow.position.set(x, y, z);
    glow.scale.set(size, size * 1.3, 1);
    root.add(glow);
    glints.push(glow);
  }
  const dark = new T.MeshBasicMaterial({
    color: 0x050103,
    map: halo,
    transparent: true,
    opacity: 0.89,
    depthWrite: false,
  });
  const pool = new T.Mesh(new T.PlaneGeometry(2.1, 1.32), dark);
  pool.rotation.x = -Math.PI / 2;
  root.add(pool);
  const chunks = new T.InstancedMesh(
    new T.DodecahedronGeometry(1),
    new T.MeshStandardMaterial({ color: 0x69525b, roughness: 0.73 }),
    82,
  );
  chunks.frustumCulled = false;
  root.add(chunks);
  const temp = new T.Object3D();
  const wisps: T.Sprite[] = [];
  const smoke = new T.SpriteMaterial({
    map: halo,
    color: 0xff6b7a,
    opacity: 0.1,
    transparent: true,
    depthWrite: false,
  });
  for (let i = 0; i < 13; i++) {
    const w = new T.Sprite(smoke);
    wisps.push(w);
    root.add(w);
  }
  function tick(
    t: number,
    ghost: T.Vector3,
    shift: number,
    wave: (p: T.Vector3) => number,
    intro: number,
    low: boolean,
  ) {
    pool.position.set(ghost.x, 0.021, ghost.z);
    glints.forEach((g, n) => {
      g.material.opacity =
        (0.44 + 0.09 * Math.sin(t * 0.55 + n) + wave(g.position) * 0.36) *
        (n === 0 ? 1.7 : 1);
    });
    chunks.count = low ? 38 : 82;
    for (let i = 0; i < chunks.count; i++) {
      const s = 0.028 + 0.105 * (0.5 + 0.5 * Math.sin(i * 35));
      temp.position.set(
        (i % 2 ? 1 : -1) * (2.25 + 1.75 * Math.sin(i * 84.1)),
        0.18 + (i % 7) * 0.62,
        11 - ((i * 13.31) % 38),
      );
      if (temp.position.z > 8 && temp.position.x > 0) temp.position.x += 2.4;
      temp.position.y +=
        0.12 * Math.sin(i + t * 0.43) +
        shift * 0.92 +
        wave(temp.position) * 1.26;
      temp.rotation.set(i + t * 0.12, i * 0.43 + t * 0.06, i);
      temp.scale.set(s, s * 0.48, s * 1.44);
      temp.updateMatrix();
      chunks.setMatrixAt(i, temp.matrix);
    }
    chunks.instanceMatrix.needsUpdate = true;
    smoke.opacity = 0.1 * intro;
    wisps.forEach((w, i) => {
      const f = (i / 13 + t * 0.12) % 1;
      w.position.copy(ghost);
      w.position.x += 0.42 * Math.sin(i * 45 + t * 0.49) * f;
      w.position.y += 0.08 + f * 0.94;
      w.position.z -= 0.24 + f * 0.79;
      w.scale.set(0.52 + f * 0.28, 1.1 - f * 0.6, 1);
    });
  }
  return {
    tick,
    dispose() {
      halo.dispose();
      chunks.dispose();
    },
  };
}
