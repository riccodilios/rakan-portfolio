"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, Stars, Text } from "@react-three/drei";
import * as THREE from "three";
import { journey } from "@/lib/journey";

function useIsMobile(breakpoint = 1024) {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [breakpoint]);
  return mobile;
}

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

function PathRibbon({
  progress,
  mobile,
}: {
  progress: number;
  mobile: boolean;
}) {
  const curve = useMemo(() => curveForJourney(), []);
  const tubular = mobile ? 64 : 120;
  const tube = useMemo(
    () => new THREE.TubeGeometry(curve, tubular, 0.035, mobile ? 8 : 12, false),
    [curve, tubular, mobile]
  );
  const glow = useMemo(
    () => new THREE.TubeGeometry(curve, tubular, 0.09, mobile ? 8 : 12, false),
    [curve, tubular, mobile]
  );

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
  const trail = useRef<THREE.Points>(null);
  const trailPos = useMemo(() => new Float32Array(24 * 3), []);

  useFrame(() => {
    if (!ref.current) return;
    const t = THREE.MathUtils.clamp(progress, 0, 1);
    const p = curve.getPointAt(t);
    ref.current.position.copy(p);

    if (trail.current) {
      const attr = trail.current.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 23; i > 0; i--) {
        attr.setXYZ(
          i,
          attr.getX(i - 1),
          attr.getY(i - 1),
          attr.getZ(i - 1)
        );
      }
      attr.setXYZ(0, p.x, p.y, p.z);
      attr.needsUpdate = true;
    }
  });

  return (
    <>
      <mesh ref={ref}>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#e9d5ff"
          emissiveIntensity={1.4}
        />
      </mesh>
      <points ref={trail}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={24}
            array={trailPos}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.05}
          color="#c4b5fd"
          transparent
          opacity={0.55}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </>
  );
}

function MilestoneNodes({
  activeIndex,
  progress,
  mobile,
}: {
  activeIndex: number;
  progress: number;
  mobile: boolean;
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
                <sphereGeometry args={[0.1, mobile ? 12 : 20, mobile ? 12 : 20]} />
                <meshStandardMaterial
                  color={active ? "#ffffff" : reached ? "#c4b5fd" : "#4c1d95"}
                  emissive={active ? "#ddd6fe" : "#6d28d9"}
                  emissiveIntensity={active ? 1.3 : reached ? 0.7 : 0.25}
                />
              </mesh>
            </Float>
            {!mobile && (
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
            )}
          </group>
        );
      })}
    </>
  );
}

function CameraFollow({
  progress,
  mobile,
}: {
  progress: number;
  mobile: boolean;
}) {
  const curve = useMemo(() => curveForJourney(), []);

  useFrame((state) => {
    const t = THREE.MathUtils.clamp(progress, 0, 1);
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const back = mobile ? -2.2 : -2.8;
    const side = mobile ? 1.15 : 1.8;
    const up = mobile ? 0.85 : 0.55;
    const desired = point
      .clone()
      .add(new THREE.Vector3(0, up, 0))
      .add(tangent.clone().multiplyScalar(back))
      .add(new THREE.Vector3(side, mobile ? 0.55 : 0.4, mobile ? 1.6 : 2.2));
    state.camera.position.lerp(desired, mobile ? 0.08 : 0.06);
    const look = point.clone().add(new THREE.Vector3(0, 0.15, 0));
    state.camera.lookAt(look);
  });

  return null;
}

function Scene({
  progress,
  activeIndex,
  mobile,
}: {
  progress: number;
  activeIndex: number;
  mobile: boolean;
}) {
  return (
    <>
      <color attach="background" args={["#07060f"]} />
      <ambientLight intensity={0.35} />
      <pointLight position={[3, 4, 4]} intensity={1.3} color="#c4b5fd" />
      <pointLight position={[-3, -2, -2]} intensity={0.7} color="#6366f1" />
      <Stars
        radius={40}
        depth={24}
        count={mobile ? 400 : 900}
        factor={2.5}
        fade
        speed={0.4}
      />
      <Sparkles
        count={mobile ? 22 : 40}
        scale={[6, 8, 6]}
        size={2}
        speed={0.25}
        color="#c4b5fd"
      />
      <PathRibbon progress={progress} mobile={mobile} />
      <MilestoneNodes
        activeIndex={activeIndex}
        progress={progress}
        mobile={mobile}
      />
      <CameraFollow progress={progress} mobile={mobile} />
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
  const mobile = useIsMobile();

  return (
    <div
      className={`surface glass-glow relative w-full overflow-hidden rounded-3xl ${
        mobile ? "h-[42vh] min-h-[240px]" : "h-[70vh]"
      }`}
    >
      <Canvas
        dpr={mobile ? [1, 1.25] : [1, 1.6]}
        camera={{ position: [3, 1, 5], fov: mobile ? 50 : 45 }}
        gl={{ antialias: !mobile, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <Scene
            progress={progress}
            activeIndex={activeIndex}
            mobile={mobile}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
