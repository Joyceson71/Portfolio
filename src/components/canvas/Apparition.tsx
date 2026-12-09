"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function Veil() {
  const group = useRef<THREE.Group>(null);
  const cloth = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const rows = 58;
    const columns = 48;
    for (let y = 0; y <= rows; y++) {
      const v = y / rows;
      const width = 0.12 + Math.pow(v, 0.72) * 0.56;
      for (let x = 0; x <= columns; x++) {
        const u = x / columns;
        const angle = u * Math.PI * 2;
        const irregular = Math.sin(angle * 3 + v * 10) * 0.035 + Math.sin(angle * 7 - v * 18) * 0.018;
        const hem = v > 0.78 ? Math.sin(angle * 5 + 0.8) * (v - 0.78) * 0.2 : 0;
        positions.push(Math.cos(angle) * (width + irregular + hem), 1.34 - v * 2.7, Math.sin(angle) * (width * 0.48 + irregular));
        uvs.push(u, v);
      }
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
      const a = y * (columns + 1) + x;
      const b = a + columns + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, []);
  const particles = useMemo(() => {
    const points = new Float32Array(210 * 3);
    for (let i = 0; i < 210; i++) {
      const sample = (seed: number) => {
        const value = Math.sin((i + 1) * seed * 127.1) * 43758.5453;
        return (value - Math.floor(value)) * 2 - 1;
      };
      points[i * 3] = sample(1.31) * 2.2;
      points[i * 3 + 1] = sample(2.17) * 2;
      points[i * 3 + 2] = sample(3.73) * 0.9;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(points, 3));
    g.userData.basePositions = points.slice();
    return g;
  }, []);

  useFrame(({ clock, pointer }) => {
    if (document.hidden) return;
    const t = clock.getElapsedTime();
    if (group.current) {
      group.current.position.y = Math.sin(t * 0.32) * 0.035;
      group.current.rotation.y += ((pointer.x * 0.13 + Math.sin(t * 0.12) * 0.025) - group.current.rotation.y) * 0.012;
      group.current.rotation.z += ((-pointer.y * 0.035) - group.current.rotation.z) * 0.01;
    }
    if (cloth.current) cloth.current.uniforms.uTime.value = t;
    const cloud = particles.getAttribute("position") as THREE.BufferAttribute;
    const base = particles.userData.basePositions as Float32Array;
    for (let i = 0; i < cloud.count; i++) {
      cloud.setXYZ(i, base[i * 3] + Math.sin(t * 0.13 + i * 1.7) * 0.035, base[i * 3 + 1] + Math.sin(t * 0.18 + i * 0.7) * 0.075, base[i * 3 + 2] + Math.cos(t * 0.15 + i) * 0.025);
    }
    cloud.needsUpdate = true;
  });

  return <>
    <group ref={group}>
      <mesh position={[0, 1.62, 0]}>
        <sphereGeometry args={[0.37, 24, 20]} />
        <meshBasicMaterial color="#aaa6b2" transparent opacity={0.09} />
      </mesh>
      <mesh geometry={geometry}>
        <shaderMaterial ref={cloth} transparent side={THREE.DoubleSide} depthWrite={false} uniforms={{ uTime: { value: 0 }, uColor: { value: new THREE.Color("#c7c1d0") } }} vertexShader={`uniform float uTime; varying vec2 vUv; varying vec3 vNormalV; varying vec3 vPositionV; void main(){ vUv=uv; vec3 p=position; float sway=sin(p.y*2.8+uTime*0.42)*0.035+sin(p.x*7.0+uTime*0.2)*0.018; p.x+=sway*(0.3+uv.y); p.z+=sin(p.y*3.4+uTime*0.31+p.x*2.0)*0.035; vec4 mv=modelViewMatrix*vec4(p,1.0); vPositionV=mv.xyz; vNormalV=normalize(normalMatrix*normal); gl_Position=projectionMatrix*mv; }`} fragmentShader={`uniform float uTime; uniform vec3 uColor; varying vec2 vUv; varying vec3 vNormalV; varying vec3 vPositionV; void main(){ float fres=pow(1.0-abs(dot(normalize(vNormalV),normalize(-vPositionV))),2.2); float edge=smoothstep(0.0,0.16,vUv.y)*smoothstep(1.0,0.76,vUv.y); float veil=0.24+0.18*sin(vUv.x*31.0+uTime*0.23)*sin(vUv.y*19.0-uTime*0.18); float tear=smoothstep(0.12,0.48, sin(vUv.x*42.0+vUv.y*15.0+uTime*0.1)*0.5+0.5); float alpha=edge*(0.045+fres*0.19)*veil*tear; gl_FragColor=vec4(uColor,alpha); }`} />
      </mesh>
    </group>
    <points geometry={particles}><pointsMaterial color="#c6bfd0" size={0.012} transparent opacity={0.28} depthWrite={false} /></points>
  </>;
}

export function Apparition() {
  return <div className="apparition-scene" aria-hidden="true"><Canvas dpr={[1, 1.35]} camera={{ position: [0, 0, 5], fov: 38 }} gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}><Veil /></Canvas></div>;
}
