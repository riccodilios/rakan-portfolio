"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Float,
  MeshDistortMaterial,
  MeshTransmissionMaterial,
} from "@react-three/drei";
import * as THREE from "three";
import SceneCanvas from "@/components/three/SceneCanvas";
import SceneEffects from "@/components/three/SceneEffects";
import AmbientDust from "@/components/three/AmbientDust";
import type { QualityProfile } from "@/components/three/useQuality";

/**
 * Signature hero object: layered computational form —
 * distorted crystalline core + transmission shell + orbital lattice.
 * Pointer-reactive; never a static low-poly ball.
 */
function ComputationalCore({ quality }: { quality: QualityProfile }) {
  const group = useRef<THREE.Group>(null);
  const lattice = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const { viewport } = useThree();

  useFrame((state, delta) => {
    const { x, y } = state.pointer;
    pointer.current.x = THREE.MathUtils.damp(pointer.current.x, x, 2.5, delta);
    pointer.current.y = THREE.MathUtils.damp(pointer.current.y, y, 2.5, delta);

    if (group.current) {
      const targetY = state.clock.elapsedTime * (quality.reducedMotion ? 0.05 : 0.18);
      group.current.rotation.y = targetY + pointer.current.x * 0.45;
      group.current.rotation.x = pointer.current.y * 0.25;
    }
    if (lattice.current && !quality.reducedMotion) {
      lattice.current.rotation.z -= delta * 0.12;
      lattice.current.rotation.x += delta * 0.05;
    }
  });

  const ringCount = quality.tier === "low" ? 2 : 3;
  const detail = quality.tier === "high" ? 64 : quality.tier === "medium" ? 48 : 32;

  return (
    <group ref={group} scale={quality.mobile ? 0.85 : 1}>
      {/* Inner luminous nucleus */}
      <Float speed={1.4} floatIntensity={0.25} rotationIntensity={0.2}>
        <mesh>
          <icosahedronGeometry args={[0.72, quality.tier === "low" ? 2 : 4]} />
          <MeshDistortMaterial
            color="#c4b5fd"
            emissive="#6d28d9"
            emissiveIntensity={0.55}
            roughness={0.15}
            metalness={0.45}
            distort={quality.reducedMotion ? 0.15 : 0.38}
            speed={quality.reducedMotion ? 0.8 : 2.2}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>
      </Float>

      {/* Translucent shell */}
      {quality.tier !== "low" ? (
        <mesh scale={1.28}>
          <icosahedronGeometry args={[0.72, 3]} />
          <MeshTransmissionMaterial
            samples={quality.tier === "high" ? 6 : 3}
            resolution={quality.tier === "high" ? 256 : 128}
            thickness={0.55}
            roughness={0.15}
            chromaticAberration={0.04}
            anisotropy={0.2}
            distortion={0.15}
            distortionScale={0.25}
            temporalDistortion={0.08}
            color="#ddd6fe"
            backside
          />
        </mesh>
      ) : (
        <mesh scale={1.28}>
          <icosahedronGeometry args={[0.72, 2]} />
          <meshPhysicalMaterial
            color="#a78bfa"
            transparent
            opacity={0.2}
            metalness={0.3}
            roughness={0.1}
            clearcoat={1}
          />
        </mesh>
      )}

      {/* Fine structural lattice — high subdivision, low opacity */}
      <mesh scale={1.52}>
        <icosahedronGeometry args={[0.72, quality.tier === "low" ? 2 : 3]} />
        <meshBasicMaterial color="#e9d5ff" wireframe transparent opacity={0.12} />
      </mesh>
      <mesh scale={1.72}>
        <torusKnotGeometry args={[0.55, 0.012, quality.tier === "low" ? 64 : 128, 8, 2, 3]} />
        <meshStandardMaterial
          color="#a78bfa"
          metalness={0.85}
          roughness={0.25}
          emissive="#6d28d9"
          emissiveIntensity={0.2}
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Orbital lattice rings */}
      <group ref={lattice}>
        {Array.from({ length: ringCount }).map((_, i) => (
          <mesh
            key={i}
            rotation={[
              Math.PI / 2 + i * 0.55,
              i * 0.7,
              i * 0.35,
            ]}
          >
            <torusGeometry args={[1.35 + i * 0.28, 0.012, 16, detail]} />
            <meshStandardMaterial
              color="#c4b5fd"
              metalness={0.9}
              roughness={0.25}
              emissive="#7c3aed"
              emissiveIntensity={0.25}
            />
          </mesh>
        ))}
      </group>

      {/* Node marks on outer orbit */}
      <OrbitNodes count={quality.mobile ? 6 : 10} />

      {/* Soft ground light catch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.85, 0]}>
        <circleGeometry args={[2.4, 64]} />
        <meshBasicMaterial color="#a78bfa" transparent opacity={0.06} />
      </mesh>

      {/* Keep pointer scale relative to viewport for mobile */}
      <mesh visible={false} scale={[viewport.width, viewport.height, 1]}>
        <planeGeometry />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
}

function OrbitNodes({ count }: { count: number }) {
  const ref = useRef<THREE.Group>(null);
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const t = (i / count) * Math.PI * 2;
        return {
          position: [
            Math.cos(t) * 1.85,
            Math.sin(t * 2) * 0.35,
            Math.sin(t) * 1.85,
          ] as [number, number, number],
          scale: 0.04 + (i % 3) * 0.015,
        };
      }),
    [count]
  );

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.2;
  });

  return (
    <group ref={ref}>
      {items.map((item, i) => (
        <mesh key={i} position={item.position} scale={item.scale}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#f5f3ff"
            emissive="#c4b5fd"
            emissiveIntensity={0.7}
            metalness={0.6}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

function Scene({ quality }: { quality: QualityProfile }) {
  return (
    <>
      <color attach="background" args={["#07060f"]} />
      <fog attach="fog" args={["#07060f", 8, 20]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 5, 3]} intensity={1.3} color="#f8fafc" />
      <pointLight position={[-3, -1, -2]} intensity={0.8} color="#818cf8" />
      <spotLight
        position={[0, 6, 2]}
        angle={0.5}
        penumbra={0.6}
        intensity={1.1}
        color="#ddd6fe"
      />
      <Environment preset="city" />
      <AmbientDust
        count={Math.floor(quality.particles * 0.65)}
        radius={5}
        color="#c4b5fd"
      />
      <ComputationalCore quality={quality} />
      <SceneEffects quality={quality} intensity={0.5} />
    </>
  );
}

export default function DisciplineConstellation() {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-lg overflow-hidden rounded-[1.75rem] sm:aspect-square sm:max-w-none lg:min-h-[520px] lg:aspect-auto">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.18),transparent_62%)]" />
      <SceneCanvas
        className="surface glass-glow absolute inset-0 h-full w-full rounded-[1.75rem]"
        camera={{ position: [0, 0.35, 5.8], fov: 38, near: 0.1, far: 40 }}
      >
        {(quality) => <Scene quality={quality} />}
      </SceneCanvas>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07060f]/95 via-[#07060f]/35 to-transparent p-4">
        <p className="meta text-violet-200/80">
          Computational signature · pointer-responsive form
        </p>
      </div>
    </div>
  );
}
