"use client";

import { Suspense, useMemo, useRef, useState } from "react";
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
  { id: "software", label: "Software", position: [0, 2.35, 0] },
  { id: "backend", label: "Backend", position: [2.05, 1.35, 0.85] },
  { id: "ai", label: "AI", position: [2.35, -0.15, -0.55] },
  { id: "security", label: "Security", position: [1.35, -1.85, 0.95] },
  { id: "data", label: "Data", position: [-0.15, -2.35, -0.35] },
  { id: "infra", label: "Infra", position: [-2.05, -1.25, 0.75] },
  { id: "ux", label: "UX / HCI", position: [-2.4, 0.25, -0.65] },
  { id: "systems", label: "Systems", position: [-1.25, 1.85, 0.55] },
  { id: "research", label: "Research", position: [0.85, 0.55, 2.15] },
  { id: "leadership", label: "Leadership", position: [-0.65, -0.45, -2.2] },
];

function Core() {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.y += delta * 0.35;
    mesh.current.rotation.x += delta * 0.12;
  });

  return (
    <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.35}>
      <mesh ref={mesh}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial
          color="#a78bfa"
          emissive="#7c3aed"
          emissiveIntensity={0.85}
          metalness={0.35}
          roughness={0.25}
          wireframe={false}
        />
      </mesh>
      <mesh scale={1.18}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshBasicMaterial color="#c4b5fd" wireframe transparent opacity={0.35} />
      </mesh>
    </Float>
  );
}

function DisciplineNode({
  node,
  active,
  onSelect,
}: {
  node: NodeDef;
  active: boolean;
  onSelect: () => void;
}) {
  const mesh = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!mesh.current) return;
    const t = state.clock.elapsedTime;
    mesh.current.position.y =
      node.position[1] + Math.sin(t * 1.2 + node.position[0]) * 0.08;
  });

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
        <sphereGeometry args={[active ? 0.18 : 0.13, 24, 24]} />
        <meshStandardMaterial
          color={active ? "#f5f3ff" : "#c4b5fd"}
          emissive={active ? "#ddd6fe" : "#7c3aed"}
          emissiveIntensity={active ? 1.2 : 0.55}
          roughness={0.2}
          metalness={0.4}
        />
      </mesh>
      <Text
        position={[0, 0.32, 0]}
        fontSize={0.16}
        color={active ? "#ffffff" : "#d4d0ea"}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.008}
        outlineColor="#0b0818"
      >
        {node.label}
      </Text>
    </group>
  );
}

function Links({ activeId }: { activeId: string | null }) {
  const segments = useMemo(() => {
    return NODES.map((node) => ({
      id: node.id,
      points: [new THREE.Vector3(0, 0, 0), new THREE.Vector3(...node.position)],
    }));
  }, []);

  return (
    <>
      {segments.map((seg) => (
        <Line
          key={seg.id}
          points={seg.points}
          color={seg.id === activeId ? "#e9d5ff" : "#7c3aed"}
          lineWidth={seg.id === activeId ? 2 : 1}
          transparent
          opacity={seg.id === activeId ? 0.95 : 0.35}
        />
      ))}
    </>
  );
}

function Scene() {
  const [activeId, setActiveId] = useState<string | null>("systems");

  return (
    <>
      <color attach="background" args={["#07060f"]} />
      <ambientLight intensity={0.45} />
      <pointLight position={[4, 5, 3]} intensity={1.4} color="#c4b5fd" />
      <pointLight position={[-4, -3, -2]} intensity={0.8} color="#6366f1" />
      <spotLight
        position={[0, 6, 2]}
        angle={0.5}
        penumbra={0.6}
        intensity={1.1}
        color="#a78bfa"
      />

      <Stars radius={40} depth={28} count={1200} factor={3} saturation={0} fade speed={0.6} />
      <Sparkles count={45} scale={8} size={2} speed={0.35} color="#c4b5fd" opacity={0.55} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.8, 0]}>
        <circleGeometry args={[3.4, 64]} />
        <meshBasicMaterial color="#a78bfa" transparent opacity={0.05} />
      </mesh>

      <Core />
      <Links activeId={activeId} />
      {NODES.map((node) => (
        <DisciplineNode
          key={node.id}
          node={node}
          active={activeId === node.id}
          onSelect={() => setActiveId(node.id)}
        />
      ))}

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate
        autoRotateSpeed={0.55}
        minPolarAngle={Math.PI / 3.2}
        maxPolarAngle={Math.PI / 1.65}
      />
    </>
  );
}

export default function DisciplineConstellation() {
  return (
    <div className="surface glass-glow relative aspect-square w-full overflow-hidden rounded-3xl">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.2),transparent_60%)]" />
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 1.2, 6.2], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07060f]/90 to-transparent p-4">
        <p className="meta text-violet-200/80">
          Interactive 3D discipline constellation · drag to orbit
        </p>
      </div>
    </div>
  );
}
