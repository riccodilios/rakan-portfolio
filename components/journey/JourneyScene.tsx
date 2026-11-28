"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Float, ContactShadows, PerspectiveCamera } from "@react-three/drei";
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
import AmbientDust from "@/components/three/AmbientDust";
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
    // Slightly thinner so the U reads as a timeline stroke, not a pipe wall
    () => new THREE.TubeGeometry(curve, steps, quality.mobile ? 0.08 : 0.07, radial, false),
    [curve, steps, radial, quality.mobile]
  );
  const core = useMemo(
    () =>
      new THREE.TubeGeometry(
        curve,
        steps,
        quality.mobile ? 0.028 : 0.024,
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
        count={Math.max(40, Math.floor(quality.particles * (quality.mobile ? 0.85 : 0.7)))}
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
      dummy.scale.setScalar(0.006);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  if (count < 1) return null;
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#e9d5ff" transparent opacity={0.45} depthWrite={false} />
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
  const ringA = useRef<THREE.Group>(null);
  const ringB = useRef<THREE.Group>(null);
  const v = STATION_VARIANTS[index % STATION_VARIANTS.length];
  const t = milestoneT(index);
  const pos = useMemo(() => curve.getPointAt(t), [curve, t]);

  useFrame((_, delta) => {
    if (!group.current) return;
    const target = active ? 1.2 : reached ? 1 : 0.78;
    damp(group.current.scale, "x", target, 0.22, delta);
    damp(group.current.scale, "y", target, 0.22, delta);
    damp(group.current.scale, "z", target, 0.22, delta);

    if (quality.reducedMotion) return;
    const spin = (active ? 1.15 : 0.55) * delta;
    if (ringA.current) ringA.current.rotation.z += spin;
    if (ringB.current) ringB.current.rotation.z -= spin * 0.72;
  });

  const mobileBoost = quality.mobile ? 1.25 : 1;

  return (
    <group position={pos} scale={mobileBoost}>
      <group ref={group}>
        <Float
          speed={active ? 1.6 : 1.05}
          floatIntensity={active ? 0.28 : 0.12}
          rotationIntensity={quality.reducedMotion ? 0 : 0.14}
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

          {/* Primary ring — spins in its orbital plane */}
          <group rotation={[Math.PI / 2 + v.tilt * 0.35, 0, index * 0.3]}>
            <group ref={ringA}>
              <mesh>
                <torusGeometry
                  args={[v.ringA, 0.014, 16, quality.tier === "low" ? 48 : 96]}
                />
                <meshPhysicalMaterial
                  color={active ? "#f5f3ff" : "#7c759a"}
                  metalness={0.95}
                  roughness={0.15}
                  emissive={active ? "#a78bfa" : "#2e1065"}
                  emissiveIntensity={active ? 0.35 : 0.05}
                />
              </mesh>
            </group>
          </group>

          {/* Secondary ring — opposite spin, unique tilt */}
          <group rotation={[Math.PI / 2, v.tilt, index * 0.5]}>
            <group ref={ringB}>
              <mesh>
                <torusGeometry
                  args={[v.ringB, 0.008, 12, quality.tier === "low" ? 40 : 80]}
                />
                <meshStandardMaterial
                  color={active ? "#e9d5ff" : "#4c4660"}
                  metalness={0.8}
                  roughness={0.25}
                  transparent
                  opacity={active ? 0.85 : 0.4}
                />
              </mesh>

              {/* Satellites ride the secondary ring */}
              {Array.from({ length: v.satellites }).map((_, i) => {
                const a = (i / v.satellites) * Math.PI * 2;
                const r = v.ringB * 0.92;
                return (
                  <mesh
                    key={i}
                    position={[Math.cos(a) * r, Math.sin(a) * r, Math.sin(a * 1.3) * 0.06]}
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
            </group>
          </group>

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
  const pos = useRef(new THREE.Vector3(0, 5, 18));
  const age = useRef(0);

  useFrame((state, delta) => {
    age.current += delta;
    const aspect = state.viewport.aspect || 1;
    const goal = cameraGoalForProgress(
      curve,
      progress.current,
      quality.mobile,
      aspect
    );
    // Snap for the first frames so we never flash a close crop
    if (age.current < 0.35) {
      pos.current.copy(goal.position);
      look.current.copy(goal.target);
    } else {
      const ease = 2.4;
      pos.current.x = THREE.MathUtils.damp(pos.current.x, goal.position.x, ease, delta);
      pos.current.y = THREE.MathUtils.damp(pos.current.y, goal.position.y, ease, delta);
      pos.current.z = THREE.MathUtils.damp(pos.current.z, goal.position.z, ease, delta);
      look.current.lerp(goal.target, 1 - Math.exp(-2.6 * delta));
    }
    state.camera.position.copy(pos.current);
    state.camera.lookAt(look.current);
    if (state.camera instanceof THREE.PerspectiveCamera) {
      state.camera.fov = goal.fov;
      state.camera.updateProjectionMatrix();
    }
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
      <PerspectiveCamera
        makeDefault
        position={[0, 4, 14]}
        fov={quality.mobile ? 52 : 42}
        near={0.1}
        far={120}
      />
      <color attach="background" args={["#08070f"]} />
      <fog attach="fog" args={["#08070f", 16, 48]} />
      <ambientLight intensity={0.38} />
      <directionalLight position={[5, 7, 6]} intensity={1.25} color="#f4f1ff" />
      <directionalLight position={[-4, 1, -2]} intensity={0.45} color="#94a3b8" />
      <pointLight position={[2, 2, 3]} intensity={0.6} color="#a78bfa" />
      <Environment preset="studio" />

      <Trajectory progress={progressRef} quality={quality} />
      <Stations activeIndex={activeIndex} quality={quality} />
      <AmbientDust
        count={Math.max(70, Math.floor(quality.particles * (quality.mobile ? 0.9 : 0.5)))}
        radius={quality.mobile ? 10 : 8}
        size={quality.mobile ? 0.04 : 0.028}
        opacity={quality.mobile ? 0.7 : 0.55}
      />
      <CameraRig progress={progressRef} quality={quality} />

      <ContactShadows
        position={[0, -3.2, 0]}
        opacity={quality.mobile ? 0.2 : 0.3}
        scale={22}
        blur={2.8}
        far={12}
      />
      <SceneEffects quality={quality} intensity={quality.mobile ? 0.55 : 0.4} />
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
      camera={{ position: [0, 4, 14], fov: 46, near: 0.1, far: 120 }}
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
