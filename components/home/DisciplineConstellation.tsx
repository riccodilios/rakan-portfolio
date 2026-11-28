"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Float,
  Line,
  OrbitControls,
  Sparkles,
  Stars,
  Text,
} from "@react-three/drei";
import * as THREE from "three";

type NodeDef = {
  id: string;
  label: string;
  position: [number, number, number];
};

const NODES: NodeDef[] = [
  { id: "software", label: "Software", position: [0, 2.55, 0.2] },
  { id: "backend", label: "Backend", position: [2.35, 1.45, 0.95] },
  { id: "ai", label: "AI", position: [2.55, -0.1, -0.65] },
  { id: "security", label: "Security", position: [1.45, -2.05, 1.05] },
  { id: "data", label: "Data", position: [-0.1, -2.55, -0.4] },
  { id: "infra", label: "Infra", position: [-2.25, -1.35, 0.85] },
  { id: "ux", label: "UX / HCI", position: [-2.6, 0.3, -0.7] },
  { id: "systems", label: "Systems", position: [-1.35, 2.0, 0.65] },
  { id: "research", label: "Research", position: [0.95, 0.6, 2.35] },
  { id: "leadership", label: "Leadership", position: [-0.7, -0.5, -2.4] },
];

function useIsMobile(breakpoint = 768) {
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

function ParticleField({
  count,
  radius,
}: {
  count: number;
  radius: number;
}) {
  const points = useRef<THREE.Points>(null);
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = radius * (0.35 + Math.random() * 0.85);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      speeds[i] = 0.15 + Math.random() * 0.45;
    }
    return { positions, speeds };
  }, [count, radius]);

  useFrame((_, delta) => {
    if (!points.current) return;
    points.current.rotation.y += delta * 0.04;
    points.current.rotation.x += delta * 0.012;
    const attr = points.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += Math.sin(performance.now() * 0.001 * speeds[i] + i) * 0.0015;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color="#c4b5fd"
        transparent
        opacity={0.75}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function OrbitRing({
  radius,
  tilt,
  speed,
}: {
  radius: number;
  tilt: number;
  speed: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.z += delta * speed;
  });

  return (
    <mesh ref={ref} rotation={[tilt, 0.2, 0]}>
      <torusGeometry args={[radius, 0.008, 16, 128]} />
      <meshBasicMaterial color="#a78bfa" transparent opacity={0.28} />
    </mesh>
  );
}

function Core({ detail }: { detail: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!mesh.current || !glow.current) return;
    mesh.current.rotation.y += delta * 0.45;
    mesh.current.rotation.x += delta * 0.18;
    glow.current.rotation.y -= delta * 0.2;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.6) * 0.04;
    glow.current.scale.setScalar(1.22 * pulse);
  });

  return (
    <Float speed={1.6} rotationIntensity={0.35} floatIntensity={0.45}>
      <mesh ref={mesh}>
        <icosahedronGeometry args={[0.58, detail]} />
        <meshStandardMaterial
          color="#b8a4ff"
          emissive="#7c3aed"
          emissiveIntensity={1.1}
          metalness={0.55}
          roughness={0.18}
        />
      </mesh>
      <mesh ref={glow}>
        <icosahedronGeometry args={[0.58, Math.max(1, detail - 1)]} />
        <meshBasicMaterial color="#ddd6fe" wireframe transparent opacity={0.32} />
      </mesh>
      <mesh scale={1.55}>
        <sphereGeometry args={[0.58, 32, 32]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.07} />
      </mesh>
    </Float>
  );
}

function DisciplineNode({
  node,
  active,
  onSelect,
  compact,
}: {
  node: NodeDef;
  active: boolean;
  onSelect: () => void;
  compact: boolean;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!mesh.current) return;
    const t = state.clock.elapsedTime;
    mesh.current.position.y =
      node.position[1] + Math.sin(t * 1.35 + node.position[0] * 2) * 0.1;
    if (halo.current) {
      halo.current.rotation.z = t * 0.8;
      const s = active ? 1.15 + Math.sin(t * 3) * 0.06 : 1;
      halo.current.scale.setScalar(s);
    }
  });

  const segs = compact ? 20 : 32;

  return (
    <group position={node.position}>
      <mesh
        ref={mesh}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[active ? 0.2 : 0.14, segs, segs]} />
        <meshStandardMaterial
          color={active ? "#f8fafc" : "#c4b5fd"}
          emissive={active ? "#e9d5ff" : "#7c3aed"}
          emissiveIntensity={active ? 1.4 : 0.65}
          roughness={0.15}
          metalness={0.45}
        />
      </mesh>
      {active && (
        <mesh ref={halo} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.32, 0.012, 12, 48]} />
          <meshBasicMaterial color="#e9d5ff" transparent opacity={0.7} />
        </mesh>
      )}
      <Text
        position={[0, compact ? 0.34 : 0.4, 0]}
        fontSize={compact ? 0.13 : 0.155}
        color={active ? "#ffffff" : "#d4d0ea"}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.008}
        outlineColor="#0b0818"
        maxWidth={1.6}
      >
        {node.label}
      </Text>
    </group>
  );
}

function Links({ activeId }: { activeId: string | null }) {
  const segments = useMemo(
    () =>
      NODES.map((node) => ({
        id: node.id,
        points: [new THREE.Vector3(0, 0, 0), new THREE.Vector3(...node.position)],
      })),
    []
  );

  return (
    <>
      {segments.map((seg) => (
        <Line
          key={seg.id}
          points={seg.points}
          color={seg.id === activeId ? "#f5f3ff" : "#7c3aed"}
          lineWidth={seg.id === activeId ? 2.2 : 1}
          transparent
          opacity={seg.id === activeId ? 0.95 : 0.3}
        />
      ))}
    </>
  );
}

function Scene({ mobile }: { mobile: boolean }) {
  const [activeId, setActiveId] = useState<string | null>("systems");
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.08;
  });

  const particleCount = mobile ? 180 : 420;
  const starCount = mobile ? 500 : 1600;
  const sparkleCount = mobile ? 28 : 70;
  const detail = mobile ? 2 : 3;

  return (
    <>
      <color attach="background" args={["#07060f"]} />
      <fog attach="fog" args={["#07060f", 12, 28]} />
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 6, 4]} intensity={1.5} color="#c4b5fd" />
      <pointLight position={[-5, -3, -3]} intensity={0.9} color="#6366f1" />
      <spotLight
        position={[0, 7, 3]}
        angle={0.55}
        penumbra={0.55}
        intensity={1.25}
        color="#a78bfa"
      />

      <Stars
        radius={50}
        depth={32}
        count={starCount}
        factor={mobile ? 2.2 : 3.2}
        saturation={0}
        fade
        speed={0.7}
      />
      <Sparkles
        count={sparkleCount}
        scale={10}
        size={mobile ? 1.6 : 2.4}
        speed={0.4}
        color="#c4b5fd"
        opacity={0.65}
      />
      <ParticleField count={particleCount} radius={mobile ? 4.2 : 5.2} />

      <group ref={group}>
        <OrbitRing radius={1.55} tilt={Math.PI / 2.4} speed={0.18} />
        <OrbitRing radius={2.15} tilt={Math.PI / 3.1} speed={-0.12} />
        {!mobile && <OrbitRing radius={2.85} tilt={Math.PI / 5} speed={0.08} />}

        <Core detail={detail} />
        <Links activeId={activeId} />
        {NODES.map((node) => (
          <DisciplineNode
            key={node.id}
            node={node}
            active={activeId === node.id}
            onSelect={() => setActiveId(node.id)}
            compact={mobile}
          />
        ))}
      </group>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate
        autoRotateSpeed={mobile ? 0.7 : 0.45}
        enableRotate={!mobile}
        minPolarAngle={Math.PI / 3.4}
        maxPolarAngle={Math.PI / 1.7}
        target={[0, 0, 0]}
      />
    </>
  );
}

export default function DisciplineConstellation() {
  const mobile = useIsMobile();

  return (
    <div className="surface glass-glow relative mx-auto aspect-[4/5] w-full max-w-lg overflow-hidden rounded-3xl sm:aspect-square sm:max-w-none lg:min-h-[520px] lg:aspect-auto">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.22),transparent_62%)]" />
      <Canvas
        dpr={mobile ? [1, 1.25] : [1, 1.75]}
        camera={{
          position: mobile ? [0, 1.4, 9.5] : [0, 1.6, 10.5],
          fov: mobile ? 48 : 40,
        }}
        gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <Scene mobile={mobile} />
        </Suspense>
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07060f]/95 via-[#07060f]/40 to-transparent p-4">
        <p className="meta text-violet-200/80">
          {mobile
            ? "3D discipline constellation · auto-orbit"
            : "Interactive 3D discipline constellation · drag to orbit"}
        </p>
      </div>
    </div>
  );
}
