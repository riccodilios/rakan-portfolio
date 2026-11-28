"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, Stars, Text } from "@react-three/drei";
import * as THREE from "three";
import { journey } from "@/lib/journey";

function curveForJourney() {
  const points = journey.map((_, i) => {
    const t = journey.length === 1 ? 0 : i / (journey.length - 1);
    const x = Math.sin(t * Math.PI) * 2.4;
    const y = 2.6 - t * 5.2;
    const z = Math.cos(t * Math.PI * 0.85) * 1.35;
    return new THREE.Vector3(x, y, z);
  });
  return new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);
}

function PathRibbon({ progress }: { progress: number }) {
  const curve = useMemo(() => curveForJourney(), []);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 120, 0.035, 12, false), [curve]);
  const glow = useMemo(() => new THREE.TubeGeometry(curve, 120, 0.09, 12, false), [curve]);

  return (
    <>
      <mesh geometry={glow}>
        <meshBasicMaterial color="#7c3aed" transparent opacity={0.18} />
      </mesh>
      <mesh geometry={tube}>
        <meshStandardMaterial
          color="#c4b5fd"
          emissive="#a78bfa"
          emissiveIntensity={0.8}
          metalness={0.3}
          roughness={0.35}
        />
      </mesh>
      <Traveler curve={curve} progress={progress} />
    </>
  );
}

function Traveler({
  curve,
  progress,
}: {
  curve: THREE.CatmullRomCurve3;
  progress: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (!ref.current) return;
    const p = curve.getPointAt(THREE.MathUtils.clamp(progress, 0, 1));
    ref.current.position.copy(p);
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.12, 24, 24]} />
      <meshStandardMaterial
        color="#ffffff"
        emissive="#e9d5ff"
        emissiveIntensity={1.4}
      />
    </mesh>
  );
}

function MilestoneNodes({
  activeIndex,
  progress,
}: {
  activeIndex: number;
  progress: number;
}) {
  const curve = useMemo(() => curveForJourney(), []);

  return (
    <>
      {journey.map((event, index) => {
        const t = journey.length === 1 ? 0 : index / (journey.length - 1);
        const pos = curve.getPointAt(t);
        const active = index === activeIndex;
        const reached = progress >= t - 0.02;
        return (
          <group key={event.id} position={pos}>
            <Float speed={1.5} floatIntensity={active ? 0.35 : 0.15}>
              <mesh scale={active ? 1.25 : reached ? 1 : 0.75}>
                <sphereGeometry args={[0.1, 20, 20]} />
                <meshStandardMaterial
                  color={active ? "#ffffff" : reached ? "#c4b5fd" : "#4c1d95"}
                  emissive={active ? "#ddd6fe" : "#6d28d9"}
                  emissiveIntensity={active ? 1.3 : reached ? 0.7 : 0.25}
                />
              </mesh>
            </Float>
            <Text
              position={[0.35, 0.05, 0]}
              fontSize={0.14}
              color={active ? "#ffffff" : "#b7b0d4"}
              anchorX="left"
              outlineWidth={0.008}
              outlineColor="#090616"
            >
              {String(index + 1).padStart(2, "0")}
            </Text>
          </group>
        );
      })}
    </>
  );
}

function CameraFollow({ progress }: { progress: number }) {
  const curve = useMemo(() => curveForJourney(), []);

  useFrame((state) => {
    const t = THREE.MathUtils.clamp(progress, 0, 1);
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const desired = point
      .clone()
      .add(new THREE.Vector3(0, 0.55, 0))
      .add(tangent.clone().multiplyScalar(-2.8))
      .add(new THREE.Vector3(1.8, 0.4, 2.2));
    state.camera.position.lerp(desired, 0.06);
    const look = point.clone().add(new THREE.Vector3(0, 0.15, 0));
    state.camera.lookAt(look);
  });

  return null;
}

function Scene({
  progress,
  activeIndex,
}: {
  progress: number;
  activeIndex: number;
}) {
  return (
    <>
      <color attach="background" args={["#07060f"]} />
      <ambientLight intensity={0.35} />
      <pointLight position={[3, 4, 4]} intensity={1.3} color="#c4b5fd" />
      <pointLight position={[-3, -2, -2]} intensity={0.7} color="#6366f1" />
      <Stars radius={40} depth={24} count={900} factor={2.5} fade speed={0.4} />
      <Sparkles count={40} scale={[6, 8, 6]} size={2} speed={0.25} color="#c4b5fd" />
      <PathRibbon progress={progress} />
      <MilestoneNodes activeIndex={activeIndex} progress={progress} />
      <CameraFollow progress={progress} />
    </>
  );
}

export default function JourneyScene({
  progress,
  activeIndex,
}: {
  progress: number;
  activeIndex: number;
}) {
  return (
    <div className="surface glass-glow relative h-[70vh] w-full overflow-hidden rounded-3xl">
      <Canvas dpr={[1, 1.6]} camera={{ position: [3, 1, 5], fov: 45 }}>
        <Suspense fallback={null}>
          <Scene progress={progress} activeIndex={activeIndex} />
        </Suspense>
      </Canvas>
    </div>
  );
}
