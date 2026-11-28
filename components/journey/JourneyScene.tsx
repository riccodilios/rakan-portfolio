"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Float, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { damp } from "maath/easing";
import { journey } from "@/lib/journey";
import {
  buildJourneyCurve,
  cameraGoalForProgress,
  milestoneT,
  STATION_VARIANTS,
} from "@/lib/journeyCurve";
import SceneCanvas from "@/components/three/SceneCanvas";
import SceneEffects from "@/components/three/SceneEffects";
import type { QualityProfile } from "@/components/three/useQuality";

function Trajectory({
  progress,
  quality,
}: {
  progress: React.MutableRefObject<number>;
  quality: QualityProfile;
}) {
  const curve = useMemo(() => buildJourneyCurve(), []);
  const steps = quality.tier === "high" ? 1400 : quality.tier === "medium" ? 800 : 420;
  const radial = quality.tier === "low" ? 10 : 24;

  // Single continuous high-res tube body (avoid stacked translucent shells = "ribbon stripes")
  const body = useMemo(
    () => new THREE.TubeGeometry(curve, steps, quality.mobile ? 0.08 : 0.1, radial, false),
    [curve, steps, radial, quality.mobile]
  );
  const core = useMemo(
    () =>
      new THREE.TubeGeometry(
        curve,
        steps,
        quality.mobile ? 0.028 : 0.034,
        Math.max(10, radial / 2),
        false
      ),
    [curve, steps, radial, quality.mobile]
  );

  const mat = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame(() => {
    if (!mat.current) return;
    // Travelled path reads warmer; rest stays graphite
    const p = progress.current;
    mat.current.emissiveIntensity = 0.12 + p * 0.18;
  });

  return (
    <group>
      <mesh geometry={body}>
        <meshPhysicalMaterial
          ref={mat}
          color="#3f3a4d"
          metalness={0.88}
          roughness={0.22}
          emissive="#6d28d9"
          emissiveIntensity={0.15}
          clearcoat={0.65}
          clearcoatRoughness={0.2}
        />
      </mesh>

      <mesh geometry={core}>
        <meshBasicMaterial color="#e9d5ff" transparent opacity={0.65} />
      </mesh>

      <FlowDust
        curve={curve}
        progress={progress}
        count={Math.floor(quality.particles * 0.7)}
      />
      <Traveler curve={curve} progress={progress} />
    </group>
  );
}

function Traveler({
  curve,
  progress,
}: {
  curve: THREE.CatmullRomCurve3;
  progress: React.MutableRefObject<number>;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const t = THREE.MathUtils.clamp(progress.current, 0, 1);
    ref.current.position.copy(curve.getPointAt(t));
    ref.current.lookAt(curve.getPointAt(Math.min(1, t + 0.025)));
  });

  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.085, 48, 48]} />
        <meshPhysicalMaterial
          color="#ffffff"
          emissive="#e9d5ff"
          emissiveIntensity={1.2}
          metalness={0.35}
          roughness={0.08}
          clearcoat={1}
        />
      </mesh>
      <mesh scale={2.4}>
        <sphereGeometry args={[0.085, 32, 32]} />
        <meshBasicMaterial color="#c4b5fd" transparent opacity={0.14} depthWrite={false} />
      </mesh>
    </group>
  );
}

function FlowDust({
  curve,
  progress,
  count,
}: {
  curve: THREE.CatmullRomCurve3;
  progress: React.MutableRefObject<number>;
  count: number;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        o: Math.random(),
        r: 0.18 + Math.random() * 0.5,
        s: 0.035 + Math.random() * 0.07,
        ph: Math.random() * Math.PI * 2,
      })),
    [count]
  );

  useFrame((state) => {
    if (!mesh.current || count < 1) return;
    const limit = Math.max(0.001, progress.current);
    const time = state.clock.elapsedTime;
    seeds.forEach((s, i) => {
      const u = ((s.o + time * s.s) % 1) * limit;
      const p = curve.getPointAt(u);
      const tan = curve.getTangentAt(u).normalize();
      const side = new THREE.Vector3(0, 1, 0).cross(tan).normalize();
      const up = tan.clone().cross(side).normalize();
      dummy.position
        .copy(p)
        .addScaledVector(side, Math.cos(time + s.ph) * s.r)
        .addScaledVector(up, Math.sin(time * 0.85 + s.ph) * s.r * 0.5);
      dummy.scale.setScalar(0.004);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  if (count < 1) return null;
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#d8d4ec" transparent opacity={0.3} depthWrite={false} />
    </instancedMesh>
  );
}

/** Sculptural station — shared design language, unique ring/satellite config */
function Station({
  index,
  active,
  reached,
  quality,
}: {
  index: number;
  active: boolean;
  reached: boolean;
  quality: QualityProfile;
}) {
  const curve = useMemo(() => buildJourneyCurve(), []);
  const group = useRef<THREE.Group>(null);
  const v = STATION_VARIANTS[index % STATION_VARIANTS.length];
  const t = milestoneT(index);
  const pos = useMemo(() => curve.getPointAt(t), [curve, t]);
  const segs = quality.tier === "low" ? 24 : 48;

  useFrame((_, delta) => {
    if (!group.current) return;
    const target = active ? 1.2 : reached ? 1 : 0.78;
    damp(group.current.scale, "x", target, 0.22, delta);
    damp(group.current.scale, "y", target, 0.22, delta);
    damp(group.current.scale, "z", target, 0.22, delta);
  });

  return (
    <group position={pos}>
      <group ref={group}>
        <Float
          speed={active ? 1.5 : 0.9}
          floatIntensity={active ? 0.22 : 0.08}
          rotationIntensity={0.1}
        >
          {/* Graphite core */}
          <mesh>
            <icosahedronGeometry args={[v.core, 2]} />
            <meshPhysicalMaterial
              color={active ? "#f8fafc" : "#9ca3af"}
              metalness={0.85}
              roughness={0.18}
              emissive={active ? "#ddd6fe" : "#3b3358"}
              emissiveIntensity={active ? 0.55 : 0.12}
              clearcoat={1}
              clearcoatRoughness={0.1}
            />
          </mesh>

          {/* Inner translucent shell */}
          <mesh scale={1.35}>
            <icosahedronGeometry args={[v.core, 1]} />
            <meshPhysicalMaterial
              color="#c4b5fd"
              transparent
              opacity={active ? 0.22 : 0.08}
              metalness={0.2}
              roughness={0.1}
              transmission={quality.tier === "low" ? 0 : 0.4}
              thickness={0.4}
            />
          </mesh>

          {/* Primary precision ring */}
          <mesh rotation={[Math.PI / 2 + v.tilt * 0.35, 0, index * 0.3]}>
            <torusGeometry args={[v.ringA, 0.014, 16, quality.tier === "low" ? 48 : 96]} />
            <meshPhysicalMaterial
              color={active ? "#f5f3ff" : "#7c759a"}
              metalness={0.95}
              roughness={0.15}
              emissive={active ? "#a78bfa" : "#2e1065"}
              emissiveIntensity={active ? 0.35 : 0.05}
            />
          </mesh>

          {/* Secondary ring — unique tilt */}
          <mesh rotation={[Math.PI / 2, v.tilt, index * 0.5]}>
            <torusGeometry args={[v.ringB, 0.008, 12, quality.tier === "low" ? 40 : 80]} />
            <meshStandardMaterial
              color={active ? "#e9d5ff" : "#4c4660"}
              metalness={0.8}
              roughness={0.25}
              transparent
              opacity={active ? 0.85 : 0.4}
            />
          </mesh>

          {/* Orbital satellites */}
          {Array.from({ length: v.satellites }).map((_, i) => {
            const a = (i / v.satellites) * Math.PI * 2;
            const r = v.ringB * 0.92;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * r, Math.sin(a * 1.3) * 0.08, Math.sin(a) * r]}
              >
                <octahedronGeometry args={[0.028, 0]} />
                <meshStandardMaterial
                  color={active ? "#ffffff" : "#a8a0c8"}
                  emissive="#7c3aed"
                  emissiveIntensity={active ? 0.5 : 0.1}
                  metalness={0.6}
                  roughness={0.25}
                />
              </mesh>
            );
          })}

          {active && (
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[v.ringB + 0.12, 0.005, 12, 64]} />
              <meshBasicMaterial color="#f5f3ff" transparent opacity={0.4} />
            </mesh>
          )}
        </Float>
      </group>
    </group>
  );
}

function Stations({
  activeIndex,
  quality,
}: {
  activeIndex: number;
  quality: QualityProfile;
}) {
  return (
    <>
      {journey.map((event, index) => (
        <Station
          key={event.id}
          index={index}
          active={index === activeIndex}
          reached={index <= activeIndex}
          quality={quality}
        />
      ))}
    </>
  );
}

function CameraRig({
  progress,
  quality,
}: {
  progress: React.MutableRefObject<number>;
  quality: QualityProfile;
}) {
  const curve = useMemo(() => buildJourneyCurve(), []);
  const look = useRef(new THREE.Vector3());
  const pos = useRef(new THREE.Vector3(-2, 1.5, 6));

  useFrame((state, delta) => {
    const goal = cameraGoalForProgress(curve, progress.current, quality.mobile);
    pos.current.x = THREE.MathUtils.damp(pos.current.x, goal.position.x, 2.6, delta);
    pos.current.y = THREE.MathUtils.damp(pos.current.y, goal.position.y, 2.6, delta);
    pos.current.z = THREE.MathUtils.damp(pos.current.z, goal.position.z, 2.6, delta);
    state.camera.position.copy(pos.current);
    look.current.lerp(goal.target, 1 - Math.exp(-2.8 * delta));
    state.camera.lookAt(look.current);
  });

  return null;
}

function Scene({
  progressRef,
  activeIndex,
  quality,
}: {
  progressRef: React.MutableRefObject<number>;
  activeIndex: number;
  quality: QualityProfile;
}) {
  return (
    <>
      <color attach="background" args={["#08070f"]} />
      <fog attach="fog" args={["#08070f", 12, 28]} />
      <ambientLight intensity={0.32} />
      <directionalLight position={[5, 7, 6]} intensity={1.2} color="#f4f1ff" />
      <directionalLight position={[-4, 1, -2]} intensity={0.4} color="#94a3b8" />
      <pointLight position={[2, 2, 3]} intensity={0.5} color="#a78bfa" />
      <Environment preset="studio" />

      <Trajectory progress={progressRef} quality={quality} />
      <Stations activeIndex={activeIndex} quality={quality} />
      <CameraRig progress={progressRef} quality={quality} />

      {!quality.mobile && (
        <ContactShadows
          position={[0, -2.4, 0]}
          opacity={0.3}
          scale={24}
          blur={2.6}
          far={8}
        />
      )}
      <SceneEffects quality={quality} intensity={0.4} />
    </>
  );
}

export default function JourneyScene({
  progressRef,
  activeIndex,
}: {
  progressRef: React.MutableRefObject<number>;
  activeIndex: number;
}) {
  return (
    <SceneCanvas
      className="absolute inset-0 h-full w-full"
      camera={{ position: [-2, 1.5, 6], fov: 40, near: 0.1, far: 80 }}
    >
      {(quality) => (
        <Scene
          progressRef={progressRef}
          activeIndex={activeIndex}
          quality={quality}
        />
      )}
    </SceneCanvas>
  );
}
