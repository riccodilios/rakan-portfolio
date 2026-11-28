"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Float, Line, Text } from "@react-three/drei";
import * as THREE from "three";
import { damp } from "maath/easing";
import {
  buildProfileGraph,
  curvedConnector,
  type GraphNode,
} from "@/lib/profileGraph";
import SceneCanvas from "@/components/three/SceneCanvas";
import SceneEffects from "@/components/three/SceneEffects";
import AmbientDust from "@/components/three/AmbientDust";
import type { QualityProfile } from "@/components/three/useQuality";

function DomainNodeMesh({
  node,
  active,
  related,
  subdued,
  hovered,
  onSelect,
  onHover,
  quality,
}: {
  node: GraphNode;
  active: boolean;
  related: boolean;
  subdued: boolean;
  hovered: boolean;
  onSelect: () => void;
  onHover: (v: boolean) => void;
  quality: QualityProfile;
}) {
  const group = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshPhysicalMaterial>(null);
  const targetScale = active ? 1.35 : hovered ? 1.18 : related ? 1.05 : 0.85;
  const detail = quality.tier === "low" ? 1 : 2;

  useFrame((state, delta) => {
    if (!group.current) return;
    damp(group.current.scale, "x", targetScale * node.scale, 0.2, delta);
    damp(group.current.scale, "y", targetScale * node.scale, 0.2, delta);
    damp(group.current.scale, "z", targetScale * node.scale, 0.2, delta);
    group.current.position.y =
      node.position[1] +
      Math.sin(state.clock.elapsedTime * 0.9 + node.position[0]) * 0.04;
    if (mat.current) {
      const opacity = subdued ? 0.28 : active || hovered ? 1 : related ? 0.85 : 0.55;
      damp(mat.current, "opacity", opacity, 0.25, delta);
      damp(
        mat.current,
        "emissiveIntensity",
        active ? 0.85 : hovered ? 0.55 : related ? 0.35 : 0.12,
        0.25,
        delta
      );
    }
  });

  return (
    <group position={node.position}>
      <group ref={group}>
        <Float speed={1.2} floatIntensity={active ? 0.25 : 0.08} rotationIntensity={0.15}>
          <mesh
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
              onHover(true);
            }}
            onPointerOut={() => {
              document.body.style.cursor = "auto";
              onHover(false);
            }}
          >
            <icosahedronGeometry args={[0.22, detail]} />
            <meshPhysicalMaterial
              ref={mat}
              color={active ? "#f5f3ff" : "#a78bfa"}
              emissive="#6d28d9"
              metalness={0.55}
              roughness={0.22}
              clearcoat={0.9}
              clearcoatRoughness={0.2}
              transparent
              opacity={1}
            />
          </mesh>
          {active && (
            <mesh scale={1.45}>
              <icosahedronGeometry args={[0.22, 1]} />
              <meshBasicMaterial color="#ddd6fe" wireframe transparent opacity={0.25} />
            </mesh>
          )}
        </Float>
        <Text
          position={[0, 0.42, 0]}
          fontSize={quality.mobile ? 0.11 : 0.13}
          color={active || hovered ? "#ffffff" : "#cfc8ea"}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.006}
          outlineColor="#090616"
          fillOpacity={subdued ? 0.35 : 1}
        >
          {node.domain.number}
        </Text>
        {!quality.mobile && (
          <Text
            position={[0, -0.4, 0]}
            fontSize={0.09}
            color={active ? "#f5f3ff" : "#a8a0c8"}
            anchorX="center"
            maxWidth={1.5}
            outlineWidth={0.005}
            outlineColor="#090616"
            fillOpacity={subdued ? 0.25 : 0.85}
          >
            {node.domain.title.split("&")[0].trim().split(" ").slice(0, 2).join(" ")}
          </Text>
        )}
      </group>

      {/* Sub-disciplines as satellites when active */}
      {active &&
        node.domain.disciplines.slice(0, quality.mobile ? 3 : 5).map((d, i) => {
          const angle = (i / 5) * Math.PI * 2;
          const r = 0.72;
          return (
            <Float key={d} speed={1.5 + i * 0.1} floatIntensity={0.2}>
              <mesh
                position={[
                  Math.cos(angle) * r,
                  Math.sin(angle * 1.3) * 0.2,
                  Math.sin(angle) * r,
                ]}
              >
                <sphereGeometry args={[0.045, 16, 16]} />
                <meshStandardMaterial
                  color="#e9d5ff"
                  emissive="#a78bfa"
                  emissiveIntensity={0.5}
                  metalness={0.4}
                  roughness={0.3}
                />
              </mesh>
            </Float>
          );
        })}
    </group>
  );
}

function CurvedEdges({
  nodes,
  edges,
  activeId,
  hoveredId,
  quality,
}: {
  nodes: GraphNode[];
  edges: ReturnType<typeof buildProfileGraph>["edges"];
  activeId: string;
  hoveredId: string | null;
  quality: QualityProfile;
}) {
  const byId = useMemo(
    () => Object.fromEntries(nodes.map((n) => [n.id, n])),
    [nodes]
  );

  return (
    <>
      {edges.map((edge) => {
        const a = byId[edge.from];
        const b = byId[edge.to];
        if (!a || !b) return null;
        const focus =
          activeId === edge.from ||
          activeId === edge.to ||
          hoveredId === edge.from ||
          hoveredId === edge.to;
        const relatedToActive =
          a.relatedIds.includes(activeId) || b.relatedIds.includes(activeId);
        const points = curvedConnector(
          a.position,
          b.position,
          0.4 + edge.strength * 0.4
        );
        return (
          <Line
            key={edge.id}
            points={points}
            color={focus ? "#f5f3ff" : relatedToActive ? "#a78bfa" : "#4c1d95"}
            lineWidth={focus ? 1.8 : 1}
            transparent
            opacity={focus ? 0.9 : relatedToActive ? 0.4 : 0.12}
          />
        );
      })}
      {quality.tier !== "low" && (
        <EdgeParticles
          nodes={nodes}
          edges={edges}
          activeId={activeId}
          count={Math.floor(quality.particles * 0.45)}
        />
      )}
    </>
  );
}

function EdgeParticles({
  nodes,
  edges,
  activeId,
  count,
}: {
  nodes: GraphNode[];
  edges: ReturnType<typeof buildProfileGraph>["edges"];
  activeId: string;
  count: number;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const byId = useMemo(
    () => Object.fromEntries(nodes.map((n) => [n.id, n])),
    [nodes]
  );
  const paths = useMemo(() => {
    return edges
      .filter(
        (e) =>
          e.from === activeId ||
          e.to === activeId ||
          byId[e.from]?.relatedIds.includes(activeId)
      )
      .slice(0, 8)
      .map((e) => curvedConnector(byId[e.from].position, byId[e.to].position, 0.5));
  }, [edges, activeId, byId]);

  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        path: i % Math.max(1, paths.length),
        t: Math.random(),
        speed: 0.08 + Math.random() * 0.12,
      })),
    [count, paths.length]
  );

  useFrame((state) => {
    if (!mesh.current || paths.length === 0) return;
    const time = state.clock.elapsedTime;
    seeds.forEach((s, i) => {
      const path = paths[s.path % paths.length];
      if (!path) return;
      const u = (s.t + time * s.speed) % 1;
      const idx = Math.floor(u * (path.length - 1));
      const p = path[idx];
      dummy.position.set(p[0], p[1], p[2]);
      dummy.scale.setScalar(0.02);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  if (paths.length === 0) return null;

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#e9d5ff" transparent opacity={0.7} depthWrite={false} />
    </instancedMesh>
  );
}

function CameraFocus({
  nodes,
  activeIndex,
  quality,
}: {
  nodes: GraphNode[];
  activeIndex: number;
  quality: QualityProfile;
}) {
  const look = useRef(new THREE.Vector3());
  const goal = useRef(new THREE.Vector3(0, 0.6, 7.2));

  useFrame((state, delta) => {
    const node = nodes[activeIndex];
    if (!node) return;
    const pos = new THREE.Vector3(...node.position);
    const dir = pos.clone().normalize();
    goal.current
      .copy(pos)
      .multiplyScalar(0.35)
      .addScaledVector(dir, quality.mobile ? 1.4 : 1.8)
      .add(new THREE.Vector3(0, 1.1, quality.mobile ? 6.8 : 7.8));
    if (goal.current.length() < 6.2) {
      goal.current.setLength(6.2);
    }
    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      goal.current.x,
      2.5,
      delta
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      goal.current.y,
      2.5,
      delta
    );
    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      goal.current.z,
      2.5,
      delta
    );
    look.current.lerp(pos.multiplyScalar(0.35), 1 - Math.exp(-3 * delta));
    state.camera.lookAt(look.current);
  });

  return null;
}

function Scene({
  activeIndex,
  onSelect,
  quality,
}: {
  activeIndex: number;
  onSelect: (index: number) => void;
  quality: QualityProfile;
}) {
  const { nodes, edges } = useMemo(() => buildProfileGraph(), []);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeId = nodes[activeIndex]?.id ?? nodes[0].id;
  const activeNode = nodes[activeIndex];
  const root = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!root.current || quality.reducedMotion) return;
    root.current.rotation.y += delta * 0.05;
  });

  return (
    <>
      <color attach="background" args={["#07060f"]} />
      <fog attach="fog" args={["#07060f", 10, 24]} />
      <ambientLight intensity={0.32} />
      <directionalLight position={[5, 7, 4]} intensity={1.15} color="#f8fafc" />
      <pointLight position={[-4, -1, -3]} intensity={0.65} color="#818cf8" />
      <pointLight position={[3, 2, 4]} intensity={0.4} color="#c4b5fd" />
      {!quality.mobile && <Environment preset="warehouse" />}
      <AmbientDust count={Math.floor(quality.particles * 0.55)} radius={6.5} />

      <group ref={root}>
        <mesh>
          <sphereGeometry args={[0.35, 32, 32]} />
          <meshPhysicalMaterial
            color="#1e1b2e"
            metalness={0.9}
            roughness={0.2}
            emissive="#4c1d95"
            emissiveIntensity={0.35}
            clearcoat={1}
          />
        </mesh>
        <CurvedEdges
          nodes={nodes}
          edges={edges}
          activeId={activeId}
          hoveredId={hoveredId}
          quality={quality}
        />
        {nodes.map((node, index) => {
          const related =
            activeNode?.relatedIds.includes(node.id) || node.id === activeId;
          const subdued = !related && hoveredId !== node.id;
          return (
            <DomainNodeMesh
              key={node.id}
              node={node}
              active={index === activeIndex}
              related={!!related}
              subdued={subdued}
              hovered={hoveredId === node.id}
              onSelect={() => onSelect(index)}
              onHover={(v) => setHoveredId(v ? node.id : null)}
              quality={quality}
            />
          );
        })}
      </group>

      <CameraFocus nodes={nodes} activeIndex={activeIndex} quality={quality} />
      <SceneEffects quality={quality} intensity={0.4} />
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
    <div className="relative aspect-square w-full overflow-hidden rounded-[1.75rem] lg:aspect-auto lg:h-[560px]">
      <SceneCanvas
        className="surface glass-glow absolute inset-0 h-full w-full rounded-[1.75rem]"
        camera={{ position: [0, 0.8, 8.2], fov: 38, near: 0.1, far: 50 }}
      >
        {(quality) => (
          <Scene
            activeIndex={activeIndex}
            onSelect={onSelect}
            quality={quality}
          />
        )}
      </SceneCanvas>
      <p className="pointer-events-none absolute bottom-4 left-4 right-4 z-10 meta text-violet-200/75">
        Engineering ecosystem · hover & select domains · camera focuses selection
      </p>
    </div>
  );
}
