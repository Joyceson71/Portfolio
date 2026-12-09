"use client";

import { Suspense, useState, useMemo, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Stars, PerformanceMonitor, Preload } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import { useStore } from "@/lib/store";
import { SKINS } from "@/lib/constants";
import { CameraRig } from "./CameraRig";
import { CityScape } from "./CityScape";
import { WebField } from "./WebField";
import { StackGraph } from "./StackGraph";
import { BeaconScene } from "./BeaconScene";
import { CoreNanotech } from "./CoreNanotech";
import { ScrollSync } from "./ScrollSync";
import { LightRig } from "./LightRig";

interface SceneContentProps {
  mouseX: number;
  mouseY: number;
  isLowPower: boolean;
}

function SceneContent({ mouseX, mouseY, isLowPower }: SceneContentProps) {
  const scrollProgress = useStore((s) => s.scrollProgress);
  const skin = useStore((s) => s.skin);
  const skinConfig = useMemo(() => SKINS[skin], [skin]);
  const chromaticOffset = useMemo(
    () =>
      new THREE.Vector2(
        skinConfig.chromaticOffset,
        skinConfig.chromaticOffset
      ),
    [skinConfig.chromaticOffset]
  );

  return (
    <>
      <ScrollSync />
      <color
        attach="background"
        args={[skin === "void" ? "#030206" : "#050309"]}
      />
      <fog attach="fog" args={["#050309", 9, 28]} />

      <LightRig
        mouseX={mouseX}
        mouseY={mouseY}
        skinColor={skinConfig.primary}
        skinAccent={skinConfig.accent}
      />

      <Stars
        radius={60}
        depth={30}
        count={isLowPower ? 450 : 900}
        factor={2.5}
        saturation={0.3}
        fade
        speed={0.35}
      />

      {/* Hero region */}
      <WebField
        mouseX={mouseX}
        mouseY={mouseY}
        scrollProgress={scrollProgress}
        skinColor={skinConfig.primary}
        skinAccent={skinConfig.accent}
      />
      <CoreNanotech
        mouseX={mouseX}
        mouseY={mouseY}
        scrollProgress={scrollProgress}
        skinColor={skinConfig.primary}
        skinAccent={skinConfig.accent}
      />

      {/* Arsenal region */}
      <StackGraph scrollProgress={scrollProgress} />

      {/* Contact region */}
      <BeaconScene
        scrollProgress={scrollProgress}
        skinColor={skinConfig.primary}
        skinAccent={skinConfig.accent}
      />

      {/* Always-present city */}
      <CityScape />

      {/* Scroll-driven camera */}
      <CameraRig mouseX={mouseX} mouseY={mouseY} />

      {/* Post-processing — simplified on mobile / low-power devices */}
      {isLowPower ? (
        <EffectComposer multisampling={0}>
          <Bloom
            luminanceThreshold={0.15}
            luminanceSmoothing={0.1}
            mipmapBlur
            intensity={2.0}
            levels={4}
          />
          <Vignette offset={0.32} darkness={0.65} />
        </EffectComposer>
      ) : (
        <EffectComposer multisampling={0}>
          <Bloom
            luminanceThreshold={0.12}
            luminanceSmoothing={0.08}
            mipmapBlur
            intensity={2.4}
            levels={5}
          />
          <ChromaticAberration
            blendFunction={BlendFunction.NORMAL}
            offset={chromaticOffset}
            radialModulation
            modulationOffset={0.75}
          />
          <Vignette offset={0.32} darkness={0.65} />
        </EffectComposer>
      )}

      <Preload all />
    </>
  );
}

interface SceneRootProps {
  mouseX?: number;
  mouseY?: number;
}

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function SceneRoot({ mouseX = 0, mouseY = 0 }: SceneRootProps) {
  const [canRender3D] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    return !reducedMotion && isWebGLSupported();
  });

  const [isLowPower, setIsLowPower] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return (
      window.innerWidth < 768 ||
      (typeof navigator.hardwareConcurrency === "number" &&
        navigator.hardwareConcurrency <= 4)
    );
  });

  const [dpr, setDpr] = useState<[number, number]>(() =>
    isLowPower ? [1, 1.25] : [1, 1.75]
  );
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!canRender3D) return;
    const onVisibility = () => {
      setIsVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [canRender3D]);

  if (!canRender3D) {
    return (
      <div
        className="scene-canvas pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 20%, color-mix(in srgb, var(--skin-primary, #CC0000) 14%, transparent), #080810 70%)",
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <Canvas
      className="scene-canvas"
      camera={{ position: [0, 2, 15], fov: 50 }}
      gl={{
        antialias: !isLowPower,
        powerPreference: "high-performance",
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      dpr={dpr}
      frameloop={isVisible ? "always" : "never"}
      aria-hidden="true"
      role="presentation"
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr([0.75, 1]);
          setIsLowPower(true);
        }}
      >
        <Suspense fallback={null}>
          <SceneContent
            mouseX={mouseX}
            mouseY={mouseY}
            isLowPower={isLowPower}
          />
        </Suspense>
      </PerformanceMonitor>
    </Canvas>
  );
}
