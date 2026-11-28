"use client";

import { Suspense, useMemo, useRef } from "react";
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
import { domains } from "@/lib/domains";

function nodePosition(index: number, total: number): [number, number, number] {
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  const radius = 2.55;
  const y = Math.sin(angle * 2) * 0.35;
  return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
}

function Core() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, d) => {
    if (!ref.current) return;
    ref.current.rotation.y += d * 0.4;
    ref.current.rotation.x += d * 0.15;
  });

  return (
    <Float speed={1.2} floatIntensity={0.4} rotationIntensity={0.2}>
      <mesh ref={ref}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial
          color="#a78bfa"
          emissive="#6d28d9"
          emissiveIntensity={1}
          metalness={0.45}
          roughness={0.22}
        />
      </mesh>
      <mesh scale={1.2}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshBasicMaterial color="#ddd6fe" wireframe transparent opacity={0.28} />
      </mesh>
    </Float>
  );
}

function DomainNode({
  index,
  active,
  onSelect,
}: {
  index: number;
  active: boolean;
  onSelect: () => void;
}) {
  const domain = domains[index];
  const position = useMemo(
    () => nodePosition(index, domains.length),
    [index]
  );
  const mesh = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!mesh.current) return;
    const t = state.clock.elapsedTime;
    mesh.current.position.y = position[1] + Math.sin(t * 1.4 + index) * 0.06;
  });

  return (
    <group position={position}>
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
        <sphereGeometry args={[active ? 0.22 : 0.14, 28, 28]} />
        <meshStandardMaterial
          color={active ? "#f8fafc" : "#c4b5fd"}
          emissive={active ? "#e9d5ff" : "#7c3aed"}
          emissiveIntensity={active ? 1.35 : 0.55}
          roughness={0.18}
          metalness={0.35}
        />
      </mesh>
      <Text
        position={[0, 0.38, 0]}
        fontSize={0.15}
        color={active ? "#ffffff" : "#cfc8ea"}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.01}
        outlineColor="#090616"
      >
        {domain.number}
      </Text>
      <Text
        position={[0, -0.36, 0]}
        fontSize={0.12}
        color={active ? "#f5f3ff" : "#a8a0c8"}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.008}
        outlineColor="#090616"
        maxWidth={1.4}
      >
        {domain.title.split("&")[0].trim()}
      </Text>
    </group>
  );
}

function Connections({ activeIndex }: { activeIndex: number }) {
  return (
    <>
      {domains.map((_, index) => {
        const pos = nodePosition(index, domains.length);
        const active = index === activeIndex;
        return (
          <Line
            key={index}
            points={[new THREE.Vector3(0, 0, 0), new THREE.Vector3(...pos)]}
            color={active ? "#f5f3ff" : "#7c3aed"}
            lineWidth={active ? 2.2 : 1}
            transparent
            opacity={active ? 0.95 : 0.28}
          />
        );
      })}
    </>
  );
}

function CameraRig({ activeIndex }: { activeIndex: number }) {
  const controls = useRef<any>(null);
  const look = useRef(new THREE.Vector3(0, 0, 0));
  const camGoal = useMemo(() => {
    const [x, y, z] = nodePosition(activeIndex, domains.length);
    const node = new THREE.Vector3(x, y, z);
    const outward = node.clone().normalize();
    // Sit outside the selected node so the fly-to reads clearly
    return node
      .clone()
      .add(outward.multiplyScalar(3.4))
      .add(new THREE.Vector3(0, 0.85, 0.4));
  }, [activeIndex]);
  const lookGoal = useMemo(() => {
    const [x, y, z] = nodePosition(activeIndex, domains.length);
    return new THREE.Vector3(x * 0.35, y * 0.5, z * 0.35);
  }, [activeIndex]);

  useFrame((state) => {
    state.camera.position.lerp(camGoal, 0.055);
    look.current.lerp(lookGoal, 0.08);
    if (controls.current) {
      controls.current.target.copy(look.current);
      controls.current.update();
    } else {
      state.camera.lookAt(look.current);
    }
  });

  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
      enableZoom={false}
      enableRotate
      autoRotate={false}
      rotateSpeed={0.45}
      minPolarAngle={Math.PI / 3.6}
      maxPolarAngle={Math.PI / 1.65}
      minDistance={4}
      maxDistance={8}
    />
  );
}

function Scene({
  activeIndex,
  onSelect,
}: {
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <>
      <color attach="background" args={["#07060f"]} />
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 4, 3]} intensity={1.5} color="#c4b5fd" />
      <pointLight position={[-4, -2, -3]} intensity={0.9} color="#6366f1" />
      <spotLight position={[0, 7, 2]} intensity={1.2} color="#a78bfa" angle={0.55} penumbra={0.5} />
      <Stars radius={50} depth={30} count={1400} factor={3} saturation={0} fade speed={0.5} />
      <Sparkles count={55} scale={9} size={2.2} speed={0.3} color="#c4b5fd" opacity={0.6} />
      <Core />
      <Connections activeIndex={activeIndex} />
      {domains.map((_, index) => (
        <DomainNode
          key={domains[index].id}
          index={index}
          active={index === activeIndex}
          onSelect={() => onSelect(index)}
        />
      ))}
      <CameraRig activeIndex={activeIndex} />
    </>
  );
}

export default function ProfileScene({
  activeIndex,
  onSelect,
}: {
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="surface glass-glow relative aspect-square w-full overflow-hidden rounded-3xl lg:aspect-auto lg:min-h-[560px]">
      <Canvas dpr={[1, 1.75]} camera={{ position: [0, 1.1, 6.4], fov: 42 }}>
        <Suspense fallback={null}>
          <Scene activeIndex={activeIndex} onSelect={onSelect} />
        </Suspense>
      </Canvas>
      <p className="pointer-events-none absolute bottom-4 left-4 right-4 meta text-violet-200/75">
        3D engineering map · click nodes · camera flies to selection
      </p>
    </div>
  );
}
