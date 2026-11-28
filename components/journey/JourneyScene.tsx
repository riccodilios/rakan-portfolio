"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Float, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { damp } from "maath/easing";
import { journey } from "@/lib/journey";
import SceneCanvas from "@/components/three/SceneCanvas";
import SceneEffects from "@/components/three/SceneEffects";
import AmbientDust from "@/components/three/AmbientDust";
import type { QualityProfile } from "@/components/three/useQuality";

/** Spatial path — deliberately non-planar for depth */
function buildJourneyCurve() {
  const pts = journey.map((_, i) => {
    const t = journey.length === 1 ? 0 : i / (journey.length - 1);
    const spiral = t * Math.PI * 1.65;
    const x = Math.sin(spiral) * (2.1 + t * 0.35);
    const y = 2.8 - t * 5.6;
    const z = Math.cos(spiral * 0.92) * (1.6 + Math.sin(t * Math.PI) * 0.55);
    return new THREE.Vector3(x, y, z);
  });
  return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.45);
}

function PathRibbon({
  progress,
  quality,
}: {
  progress: React.MutableRefObject<number>;
  quality: QualityProfile;
}) {
  const curve = useMemo(() => buildJourneyCurve(), []);
  const segs = quality.tier === "high" ? 220 : quality.tier === "medium" ? 140 : 80;
  const radial = quality.tier === "low" ? 6 : 12;

  const trailGeo = useMemo(
    () => new THREE.TubeGeometry(curve, segs, 0.018, radial, false),
    [curve, segs, radial]
  );
  const shellGeo = useMemo(
    () => new THREE.TubeGeometry(curve, segs, 0.038, radial, false),
    [curve, segs, radial]
  );

  const mat = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color("#9ca3af") },
      uColorB: { value: new THREE.Color("#c4b5fd") },
      uColorC: { value: new THREE.Color("#f5f3ff") },
    }),
    []
  );

  useFrame((_, delta) => {
    if (!mat.current) return;
    mat.current.uniforms.uProgress.value = progress.current;
    mat.current.uniforms.uTime.value += delta;
  });

  return (
    <group>
      <mesh geometry={shellGeo}>
        <meshStandardMaterial
          color="#1e1b2e"
          metalness={0.85}
          roughness={0.35}
          transparent
          opacity={0.45}
        />
      </mesh>
      <mesh geometry={trailGeo}>
        <shaderMaterial
          ref={mat}
          transparent
          depthWrite={false}
          uniforms={uniforms}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            uniform float uProgress;
            uniform float uTime;
            uniform vec3 uColorA;
            uniform vec3 uColorB;
            uniform vec3 uColorC;
            varying vec2 vUv;
            void main() {
              float edge = smoothstep(uProgress - 0.04, uProgress + 0.01, vUv.x);
              float traveled = 1.0 - edge;
              float pulse = 0.55 + 0.45 * sin(vUv.x * 40.0 - uTime * 3.0);
              vec3 col = mix(uColorA, uColorB, traveled);
              col = mix(col, uColorC, traveled * pulse * 0.35);
              float alpha = mix(0.18, 0.95, traveled);
              // soft tip highlight at traveler
              float tip = 1.0 - smoothstep(0.0, 0.05, abs(vUv.x - uProgress));
              col = mix(col, uColorC, tip * 0.85);
              alpha = max(alpha, tip * 0.9);
              gl_FragColor = vec4(col, alpha);
            }
          `}
        />
      </mesh>
      <FlowParticles curve={curve} progress={progress} count={quality.particles} />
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
  const group = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!group.current) return;
    const t = THREE.MathUtils.clamp(progress.current, 0, 1);
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    group.current.position.copy(p);
    group.current.lookAt(p.clone().add(tangent));
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[0.09, 32, 32]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#e9d5ff"
          emissiveIntensity={1.6}
          metalness={0.2}
          roughness={0.15}
        />
      </mesh>
      <mesh scale={1.8}>
        <sphereGeometry args={[0.09, 24, 24]} />
        <meshBasicMaterial color="#c4b5fd" transparent opacity={0.12} />
      </mesh>
    </group>
  );
}

function FlowParticles({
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
        offset: Math.random(),
        radius: 0.08 + Math.random() * 0.22,
        speed: 0.08 + Math.random() * 0.18,
        phase: Math.random() * Math.PI * 2,
      })),
    [count]
  );

  useFrame((state) => {
    if (!mesh.current) return;
    const limit = Math.max(0.001, progress.current);
    const t = state.clock.elapsedTime;
    seeds.forEach((s, i) => {
      const u = ((s.offset + t * s.speed) % 1) * limit;
      const p = curve.getPointAt(u);
      const tan = curve.getTangentAt(u);
      const binormal = new THREE.Vector3(0, 1, 0).cross(tan).normalize();
      const normal = tan.clone().cross(binormal).normalize();
      const swirl =
        Math.cos(t * 1.4 + s.phase) * s.radius * binormal.x +
        Math.sin(t * 1.1 + s.phase) * s.radius * normal.x;
      const swiry =
        Math.cos(t * 1.4 + s.phase) * s.radius * binormal.y +
        Math.sin(t * 1.1 + s.phase) * s.radius * normal.y;
      const swirz =
        Math.cos(t * 1.4 + s.phase) * s.radius * binormal.z +
        Math.sin(t * 1.1 + s.phase) * s.radius * normal.z;
      dummy.position.set(p.x + swirl, p.y + swiry, p.z + swirz);
      const scale = 0.006 + (1 - Math.abs(u - limit)) * 0.008;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshStandardMaterial
        color="#e9d5ff"
        emissive="#a78bfa"
        emissiveIntensity={0.45}
        transparent
        opacity={0.4}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

function Milestones({
  activeIndex,
  progress,
  quality,
}: {
  activeIndex: number;
  progress: React.MutableRefObject<number>;
  quality: QualityProfile;
}) {
  const curve = useMemo(() => buildJourneyCurve(), []);
  const groups = useRef<(THREE.Group | null)[]>([]);

  useFrame((_, delta) => {
    journey.forEach((_, index) => {
      const g = groups.current[index];
      if (!g) return;
      const t = journey.length === 1 ? 0 : index / (journey.length - 1);
      const active = index === activeIndex;
      const reached = progress.current >= t - 0.015;
      const target = active ? 1.35 : reached ? 1 : 0.72;
      damp(g.scale, "x", target, 0.25, delta);
      damp(g.scale, "y", target, 0.25, delta);
      damp(g.scale, "z", target, 0.25, delta);
    });
  });

  const segs = quality.tier === "low" ? 16 : 32;

  return (
    <>
      {journey.map((event, index) => {
        const t = journey.length === 1 ? 0 : index / (journey.length - 1);
        const pos = curve.getPointAt(t);
        const active = index === activeIndex;
        return (
          <group
            key={event.id}
            position={pos}
            ref={(el) => {
              groups.current[index] = el;
            }}
          >
            <Float
              speed={active ? 2 : 1}
              floatIntensity={active ? 0.35 : 0.12}
              rotationIntensity={0.2}
            >
              <mesh>
                <sphereGeometry args={[0.11, segs, segs]} />
                <meshPhysicalMaterial
                  color={active ? "#f8fafc" : "#b8a4ff"}
                  emissive={active ? "#ddd6fe" : "#5b21b6"}
                  emissiveIntensity={active ? 0.7 : 0.2}
                  metalness={0.7}
                  roughness={0.12}
                  clearcoat={1}
                  clearcoatRoughness={0.08}
                  reflectivity={1}
                />
              </mesh>
              <mesh scale={1.55}>
                <sphereGeometry args={[0.11, 24, 24]} />
                <meshBasicMaterial
                  color={active ? "#e9d5ff" : "#7c3aed"}
                  transparent
                  opacity={active ? 0.18 : 0.08}
                />
              </mesh>
              {active && (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.3, 0.008, 12, 64]} />
                  <meshBasicMaterial color="#f5f3ff" transparent opacity={0.55} />
                </mesh>
              )}
            </Float>
          </group>
        );
      })}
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
  const desired = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const t = THREE.MathUtils.clamp(progress.current, 0, 1);
    const point = curve.getPointAt(t);
    const ahead = curve.getPointAt(Math.min(1, t + 0.04));
    const tangent = curve.getTangentAt(t).normalize();

    // Pull back far enough to read the curve, not a local tube segment
    const side = quality.mobile ? 1.35 : 2.35;
    const back = quality.mobile ? -3.1 : -4.2;
    const lift = quality.mobile ? 1.25 : 1.15;

    desired.current
      .copy(point)
      .addScaledVector(tangent, back)
      .add(new THREE.Vector3(side, lift, quality.mobile ? 2.1 : 3.0));

    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      desired.current.x,
      3.2,
      delta
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      desired.current.y,
      3.2,
      delta
    );
    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      desired.current.z,
      3.2,
      delta
    );

    look.current.lerp(ahead, 1 - Math.exp(-3 * delta));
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
  const root = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!root.current || quality.reducedMotion) return;
    root.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.04;
  });

  return (
    <>
      <color attach="background" args={["#07060f"]} />
      <fog attach="fog" args={["#07060f", 8, 22]} />
      <ambientLight intensity={0.28} />
      <directionalLight position={[4, 6, 3]} intensity={1.1} color="#f5f3ff" />
      <pointLight position={[-3, 2, -2]} intensity={0.7} color="#818cf8" />
      <pointLight position={[2, -2, 3]} intensity={0.45} color="#c4b5fd" />
      {!quality.mobile && <Environment preset="city" />}
      <AmbientDust count={Math.floor(quality.particles * 0.7)} radius={7} />
      <group ref={root}>
        <PathRibbon progress={progressRef} quality={quality} />
        <Milestones
          activeIndex={activeIndex}
          progress={progressRef}
          quality={quality}
        />
      </group>
      <CameraRig progress={progressRef} quality={quality} />
      {!quality.mobile && (
        <ContactShadows
          position={[0, -3.4, 0]}
          opacity={0.25}
          scale={14}
          blur={2.5}
          far={6}
        />
      )}
      <SceneEffects quality={quality} intensity={0.45} />
    </>
  );
}

export default function JourneyScene({
  progressRef,
  activeIndex,
  fullBleed = false,
}: {
  progressRef: React.MutableRefObject<number>;
  activeIndex: number;
  fullBleed?: boolean;
}) {
  return (
    <SceneCanvas
      className={
        fullBleed
          ? "absolute inset-0 h-full w-full"
          : "relative h-[42vh] min-h-[240px] w-full overflow-hidden rounded-[1.75rem] lg:h-[70vh]"
      }
      camera={{ position: [3.2, 1.2, 5.2], fov: fullBleed ? 46 : 42, near: 0.1, far: 60 }}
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
