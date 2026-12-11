import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export function witness(body: T.Group, onFailure: () => void) {
  let disposed = false;
  let rig: T.Group | undefined;
  const nodes = new Map<string, T.Object3D>();
  const clock = { value: 0 },
    presence = { value: 0 },
    manifest = { value: 0 };
  const hand = new T.Group();
  const wrist = new T.LatheGeometry(
    [
      [0.036, 0.012],
      [0.042, 0.044],
      [0.046, 0.084],
      [0.058, 0.18],
      [0.069, 0.29],
      [0.063, 0.44],
    ].map(([r, y]) => new T.Vector2(r, y)),
    16,
  );
  wrist.scale(1, 0.99, 0.75);
  const reach = new T.MeshStandardMaterial({
    color: 0xffe7ea,
    emissive: 0xff6b7a,
    emissiveIntensity: 0.4,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    alphaHash: true,
  });
  hand.visible = false;
  const forearm = reach.clone();
  forearm.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying float cuff;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ncuff=position.y;",
      );
    shader.fragmentShader =
      "varying float cuff;\n" +
      shader.fragmentShader.replace(
        "#include <alphahash_fragment>",
        "diffuseColor.a*=1.-smoothstep(.055,.32,cuff);\n#include <alphahash_fragment>",
      );
  };
  new GLTFLoader().load(
    "/models/witness.glb",
    ({ scene }) => {
      const materials = new Set<T.MeshStandardMaterial>();
      scene.traverse((part) => {
        nodes.set(part.name, part);
        if (!(part instanceof T.Mesh)) return;
        const mat = part.material as T.MeshStandardMaterial;
        if (disposed) {
          part.geometry.dispose();
          mat.dispose();
          if (part instanceof T.SkinnedMesh) part.skeleton.dispose();
          return;
        }
        if (materials.has(mat)) return;
        materials.add(mat);
        mat.alphaHash = true;
        const kind =
          mat.name === "Porcelain"
            ? 2
            : mat.name === "Fingers"
              ? 1
              : mat.name === "Hair"
                ? 3
                : 0;
        mat.customProgramCacheKey = () => "witness-" + kind;
        mat.onBeforeCompile = (shader) => {
          Object.assign(shader.uniforms, {
            spectreClock: clock,
            presence,
            manifest,
          });
          const common =
            "varying vec3 spectralPoint; uniform float spectreClock,presence,manifest;\n";
          shader.vertexShader =
            common +
            shader.vertexShader.replace(
              "#include <project_vertex>",
              `
          spectralPoint=(modelMatrix*vec4(transformed,1.)).xyz;
          float loose=1.-smoothstep(.18,1.45,spectralPoint.y);
          transformed.x+=loose*(.08*sin(spectralPoint.y*6.+spectreClock)+.14*manifest);
          transformed.z+=loose*.09*sin(spectralPoint.x*8.+spectreClock*.74);
          #include <project_vertex>`,
            );
          shader.fragmentShader =
            common +
            shader.fragmentShader
              .replace(
                "#include <alphahash_fragment>",
                `
          vec3 w=spectralPoint;
          float eddy=.5+.25*sin(w.y*19.+sin(w.x*27.+spectreClock)+w.z*14.)+
            .25*sin(37.*w.x+24.*w.z+spectreClock*1.4+sin(w.y*31.));
          float hem=smoothstep(.12,.96,w.y+.47*(eddy-.5));
          float disintegrate=smoothstep(.86,1.16,eddy*.46+1.-presence+.18*(1.-hem));
          diffuseColor.a*=presence*hem*(1.-disintegrate)*smoothstep(.28,.94,vViewPosition.z);
          ${kind === 1 ? "diffuseColor.a*=smoothstep(.17,.69,eddy+.14*sin(spectreClock));" : ""}
          #include <alphahash_fragment>`,
              )
              .replace(
                "#include <opaque_fragment>",
                `
          float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);
          float light=dot(outgoingLight,vec3(.42,.44,.14));
          vec3 rose=vec3(1.,.147,.195);
          vec3 pearl=vec3(1.,.799,.823);
          ${
            kind === 2
              ? `
          // Keep the scanned sockets dark while the high planes catch rose light.
          outgoingLight=(light+diffuseColor.r*.19)*mix(vec3(1.,.48,.55),pearl,smoothstep(.16,.7,light));
          outgoingLight+=rose*edge*.24+vec3(.23,.005,.018)*manifest*eddy;`
              : `
          vec3 cherry=mix(vec3(.89,.019,.072),vec3(2.1,.092,.24),eddy);
          outgoingLight=light*cherry + rose*edge*(.065+.19*eddy);
          outgoingLight+=vec3(.30,.002,.024)*manifest*eddy;
          outgoingLight+=pearl*edge*edge*(.033+.105*manifest);
          ${kind === 3 ? "outgoingLight*=.46;" : ""}
          ${kind === 1 ? "outgoingLight+=pearl*(.055+.13*edge);" : ""}`
          }
          #include <opaque_fragment>`,
              );
        };
      });
      if (disposed) return;
      rig = scene;
      body.add(scene);
      const palm = nodes.get("RightHand")!.clone();
      palm.traverse((part) => {
        if (part instanceof T.Mesh) part.material = reach;
      });
      palm.position.set(0, 0, 0);
      palm.rotation.x = 2.74;
      palm.add(new T.Mesh(wrist, forearm));
      hand.add(palm);
    },
    undefined,
    () => {
      if (!disposed) onFailure();
    },
  );

  function animate(
    t: number,
    yaw: number,
    distance: number,
    facePixels: number,
    alpha: number,
    power: number,
  ) {
    clock.value = t;
    presence.value = alpha;
    manifest.value = power;
    if (!rig) return;
    rig.visible = alpha > 0.015 && distance < 38;
    const middle = nodes.get("Midrange");
    const portrait = facePixels >= 92 || (!middle && facePixels >= 34);
    nodes.get("Portrait")!.visible = portrait;
    if (middle) middle.visible = !portrait && facePixels >= 34;
    nodes.get("Distant")!.visible = facePixels < 34;
    nodes
      .get("Head")!
      .rotation.set(0.14 + 0.036 * Math.sin(t * 0.48), yaw, -0.155, "YXZ");
    nodes.get("Spine")!.rotation.z = -0.048 + 0.028 * Math.sin(t * 0.7);
    for (const [side, s] of [
      ["Left", -1],
      ["Right", 1],
    ] as const) {
      nodes.get(side + "Arm")!.rotation.z =
        s * (0.065 + 0.08 * power + 0.044 * Math.sin(t * 0.72 + s));
      nodes.get(side + "Elbow")!.rotation.x =
        -0.19 - 0.29 * power + 0.15 * Math.sin(t * 0.65 + s);
      for (let j = 0; j < 5; j++)
        nodes.get(side + "Digit" + j)!.rotation.x =
          -0.22 - 0.19 * Math.sin(t * 0.74 + j);
    }
  }
  function touch(progress: number) {
    hand.visible = progress < 1 && !!rig;
    if (!hand.visible) return;
    const stretch = Math.sin(progress * Math.PI);
    hand.scale.setScalar(1.08);
    hand.position.set(
      0.22 - 0.145 * stretch - Math.tan(hand.rotation.y) * 0.64 * stretch,
      -0.48 + 0.28 * stretch + Math.tan(hand.rotation.x) * 0.64 * stretch,
      -0.26 - 0.31 * stretch,
    );
    hand.rotation.z = 0.46 - 0.18 * stretch;
    reach.opacity = forearm.opacity = 0.93 * Math.sqrt(stretch);
    hand.children[0].children.forEach((part, j) => {
      if (part instanceof T.Bone)
        part.rotation.x = -0.58 + (j === 2 ? 0.83 : 0.38) * stretch;
    });
  }
  return {
    animate,
    hand,
    touch,
    dispose() {
      disposed = true;
      reach.dispose();
      wrist.dispose();
      forearm.dispose();
      rig?.traverse((o) => {
        if (o instanceof T.SkinnedMesh) o.skeleton.dispose();
      });
    },
  };
}
