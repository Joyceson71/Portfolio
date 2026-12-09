"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SKILLS, CLUSTER_CENTERS, type SkillCluster } from "@/lib/constants";

// ── Force-directed skill constellation ──────────────────────────
// Deterministic LCG pseudo-random to give stable positions across HMR/re-renders
function lcg(seed: number) {
  let s = seed;
  return () => {
    s = (1664525 * s + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

const CLUSTER_COLORS: Record<SkillCluster, string> = {
  web: "#61dafb",
  creative: "#CC0000",
  ai: "#a855f7",
  security: "#1793d1",
};

interface NodeData {
  position: THREE.Vector3;
  cluster: SkillCluster;
  name: string;
  color: string;
}

function buildNodes(): NodeData[] {
  const rand = lcg(0xdeadbeef);
  return SKILLS.map((skill) => {
    const center = CLUSTER_CENTERS[skill.cluster];
    const angle = rand() * Math.PI * 2;
    const r = 0.8 + rand() * 1.4;
    return {
      position: new THREE.Vector3(
        center[0] + Math.cos(angle) * r,
        center[1] + Math.sin(angle) * r,
        center[2] + (rand() - 0.5) * 0.8
      ),
      cluster: skill.cluster,
      name: skill.name,
      color: CLUSTER_COLORS[skill.cluster],
    };
  });
}

function ConnectingStrand({
  a,
  b,
  color,
}: {
  a: THREE.Vector3;
  b: THREE.Vector3;
  color: string;
}) {
  const pts = useMemo(
    () => new Float32Array([a.x, a.y, a.z, b.x, b.y, b.z]),
    [a, b]
  );
  return (
    <line>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pts, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color={color} transparent opacity={0.25} />
    </line>
  );
}

interface SkillNodeProps {
  data: NodeData;
  index: number;
  active: boolean;
}

function SkillNode({ data, index, active }: SkillNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    if (!active || !meshRef.current) return;
    const t = state.clock.elapsedTime + index * 0.4;
    meshRef.current.position.y = data.position.y + Math.sin(t * 0.6) * 0.12;
    meshRef.current.rotation.y += 0.008;
  });

  return (
    <mesh ref={meshRef} position={data.position}>
      <sphereGeometry args={[0.14, 14, 14]} />
      <meshStandardMaterial
        color={data.color}
        emissive={data.color}
        emissiveIntensity={2.5}
        roughness={0.1}
        metalness={0.8}
      />
    </mesh>
  );
}

interface StackGraphProps {
  scrollProgress: number;
}

export function StackGraph({ scrollProgress }: StackGraphProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const nodes = useMemo(() => buildNodes(), []);

  // Visible in arsenal range 0.56–0.78
  const localT = Math.max(0, Math.min(1, (scrollProgress - 0.56) / 0.14));
  const fadeOut =
    scrollProgress > 0.72
      ? Math.max(0, 1 - (scrollProgress - 0.72) / 0.08)
      : 1;
  const scale = localT * fadeOut;
  const isVisible = scale > 0.01;

  useFrame((_, delta) => {
    if (!isVisible || !groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.04;
  });

  // Build intra-cluster strands
  const strands = useMemo(() => {
    const s: { a: THREE.Vector3; b: THREE.Vector3; color: string }[] = [];
    nodes.forEach((a, i) => {
      nodes.forEach((b, j) => {
        if (j <= i) return;
        if (a.cluster === b.cluster) {
          s.push({ a: a.position, b: b.position, color: a.color });
        }
      });
    });
    return s;
  }, [nodes]);

  return (
    <group
      ref={groupRef}
      visible={isVisible}
      scale={[scale, scale, scale]}
    >
      {strands.map((strand, i) => (
        <ConnectingStrand
          key={i}
          a={strand.a}
          b={strand.b}
          color={strand.color}
        />
      ))}
      {nodes.map((node, i) => (
        <SkillNode
          key={node.name}
          data={node}
          index={i}
          active={isVisible}
        />
      ))}

      {/* Cluster center glows */}
      {(
        Object.entries(CLUSTER_CENTERS) as [
          SkillCluster,
          [number, number, number],
        ][]
      ).map(([cluster, center]) => (
        <mesh key={cluster} position={center}>
          <sphereGeometry args={[0.18, 14, 14]} />
          <meshStandardMaterial
            color={CLUSTER_COLORS[cluster]}
            emissive={CLUSTER_COLORS[cluster]}
            emissiveIntensity={3.5}
            transparent
            opacity={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}
