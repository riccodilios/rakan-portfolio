"use client";

import { useMemo, useRef } from "react";
import { extend, useFrame } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import { MeshLineGeometry, MeshLineMaterial } from "meshline";
import * as THREE from "three";
import { damp } from "maath/easing";
import { journey } from "@/lib/journey";
import SceneCanvas from "@/components/three/SceneCanvas";
import SceneEffects from "@/components/three/SceneEffects";
import AmbientDust from "@/components/three/AmbientDust";
import type { QualityProfile } from "@/components/three/useQuality";

extend({ MeshLineGeometry, MeshLineMaterial });

const LINE_POINTS = 900;
const CURVE_AHEAD = 0.035;

/**
 * Atmos / Wawa Sensei style: long Catmull-Rom corridor with ExtrudeGeometry ribbon
 * + MeshLine glow (pmndrs/meshline) instead of low-poly TubeGeometry spheres.
 */
function buildJourneyCurve() {
  const span = 9.2;
  const pts = journey.map((_, i) => {
    const t = journey.length === 1 ? 0 : i / (journey.length - 1);
    const angle = t * Math.PI * 1.35;
    const x = Math.sin(angle) * (2.8 + t * 0.6) + Math.sin(t * Math.PI * 2.2) * 0.55;
    const y = 3.2 - t * span + Math.cos(t * Math.PI * 1.4) * 0.35;
    const z = Math.cos(angle * 0.9) * (2.4 + Math.sin(t * Math.PI) * 0.9);
    return new THREE.Vector3(x, y, z);
  });
  return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.65);
}

function PathRibbon({
  progress,
  quality,
}: {
  progress: React.MutableRefObject<number>;
  quality: QualityProfile;
}) {
  const curve = useMemo(() => buildJourneyCurve(), []);
  const steps = quality.tier === "high" ? LINE_POINTS : quality.tier === "medium" ? 520 : 280;

  // Flat extruded ribbon — Atmos technique (smooth, not faceted tube)
  const ribbonGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const half = quality.mobile ? 0.055 : 0.075;
    shape.moveTo(0, -half);
    shape.lineTo(0, half);
    return new THREE.ExtrudeGeometry(shape, {
      steps,
      bevelEnabled: false,
      extrudePath: curve,
    });
  }, [curve, steps, quality.mobile]);

  const glowGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const half = quality.mobile ? 0.12 : 0.16;
    shape.moveTo(0, -half);
    shape.lineTo(0, half);
    return new THREE.ExtrudeGeometry(shape, {
      steps: Math.floor(steps * 0.55),
      bevelEnabled: false,
      extrudePath: curve,
    });
  }, [curve, steps, quality.mobile]);

  const ribbonMat = useRef<THREE.ShaderMaterial>(null);
  const lineRef = useRef<any>(null);

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color("#3b3358") },
      uColorB: { value: new THREE.Color("#c4b5fd") },
      uColorC: { value: new THREE.Color("#ffffff") },
    }),
    []
  );

  const linePoints = useMemo(() => {
    const pts = curve.getPoints(steps);
    return new Float32Array(pts.flatMap((p) => [p.x, p.y, p.z]));
  }, [curve, steps]);

  useFrame((_, delta) => {
    if (ribbonMat.current) {
      ribbonMat.current.uniforms.uProgress.value = progress.current;
      ribbonMat.current.uniforms.uTime.value += delta;
    }
    if (lineRef.current?.material) {
      lineRef.current.material.dashOffset -= delta * 0.12;
      lineRef.current.material.opacity =
        0.35 + progress.current * 0.45 + Math.sin(performance.now() * 0.002) * 0.05;
    }
  });

  return (
    <group>
      {/* Soft volumetric glow under the path */}
      <mesh geometry={glowGeo}>
        <meshBasicMaterial color="#7c3aed" transparent opacity={0.08} depthWrite={false} />
      </mesh>

      {/* Main extruded ribbon with progress reveal */}
      <mesh geometry={ribbonGeo}>
        <shaderMaterial
          ref={ribbonMat}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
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
              float traveled = 1.0 - smoothstep(uProgress - 0.03, uProgress + 0.008, vUv.x);
              float tip = 1.0 - smoothstep(0.0, 0.035, abs(vUv.x - uProgress));
              float shimmer = 0.5 + 0.5 * sin(vUv.x * 55.0 - uTime * 2.4);
              vec3 col = mix(uColorA, uColorB, traveled);
              col = mix(col, uColorC, tip * 0.9 + traveled * shimmer * 0.12);
              float alpha = mix(0.14, 0.92, traveled);
              alpha = max(alpha, tip * 0.95);
              // soft edge falloff across ribbon width
              float edge = smoothstep(0.0, 0.15, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
              alpha *= max(0.35, edge);
              gl_FragColor = vec4(col, alpha);
            }
          `}
        />
      </mesh>

      {/* pmndrs MeshLine — silky center stroke with dash motion */}
      <mesh ref={lineRef}>
        {/* @ts-expect-error meshline extended elements */}
        <meshLineGeometry points={linePoints} />
        {/* @ts-expect-error meshline extended elements */}
        <meshLineMaterial
          transparent
          depthTest={false}
          lineWidth={quality.mobile ? 0.35 : 0.5}
          color="#e9d5ff"
          dashArray={0.06}
          dashRatio={0.55}
          toneMapped={false}
        />
      </mesh>

      <PathSparkles curve={curve} progress={progress} count={Math.floor(quality.particles * 0.55)} />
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
    const look = curve.getPointAt(Math.min(1, t + CURVE_AHEAD));
    group.current.position.copy(p);
    group.current.lookAt(look);
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[0.08, 48, 48]} />
        <meshPhysicalMaterial
          color="#ffffff"
          emissive="#ddd6fe"
          emissiveIntensity={1.2}
          metalness={0.35}
          roughness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </mesh>
      <mesh scale={2.4}>
        <sphereGeometry args={[0.08, 32, 32]} />
        <meshBasicMaterial color="#c4b5fd" transparent opacity={0.14} depthWrite={false} />
      </mesh>
    </group>
  );
}

function PathSparkles({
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
        radius: 0.12 + Math.random() * 0.35,
        speed: 0.05 + Math.random() * 0.1,
        phase: Math.random() * Math.PI * 2,
      })),
    [count]
  );

  useFrame((state) => {
    if (!mesh.current || count === 0) return;
    const limit = Math.max(0.001, progress.current);
    const t = state.clock.elapsedTime;
    seeds.forEach((s, i) => {
      const u = ((s.offset + t * s.speed) % 1) * limit;
      const p = curve.getPointAt(u);
      const tan = curve.getTangentAt(u).normalize();
      const side = new THREE.Vector3(0, 1, 0).cross(tan).normalize();
      const up = tan.clone().cross(side).normalize();
      const ox = Math.cos(t * 1.2 + s.phase) * s.radius;
      const oy = Math.sin(t * 0.9 + s.phase) * s.radius * 0.6;
      dummy.position
        .copy(p)
        .addScaledVector(side, ox)
        .addScaledVector(up, oy);
      dummy.scale.setScalar(0.004 + (u / limit) * 0.006);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  if (count === 0) return null;

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#e9d5ff" transparent opacity={0.35} depthWrite={false} />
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
  const segs = quality.tier === "low" ? 24 : 48;

  useFrame((_, delta) => {
    journey.forEach((_, index) => {
      const g = groups.current[index];
      if (!g) return;
      const t = journey.length === 1 ? 0 : index / (journey.length - 1);
      const active = index === activeIndex;
      const reached = progress.current >= t - 0.015;
      const target = active ? 1.28 : reached ? 1 : 0.7;
      damp(g.scale, "x", target, 0.22, delta);
      damp(g.scale, "y", target, 0.22, delta);
      damp(g.scale, "z", target, 0.22, delta);
    });
  });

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
              speed={active ? 1.8 : 1}
              floatIntensity={active ? 0.28 : 0.1}
              rotationIntensity={0.15}
            >
              <mesh>
                <sphereGeometry args={[0.1, segs, segs]} />
                <meshPhysicalMaterial
                  color={active ? "#ffffff" : "#b8a4ff"}
                  emissive={active ? "#e9d5ff" : "#5b21b6"}
                  emissiveIntensity={active ? 0.65 : 0.18}
                  metalness={0.75}
                  roughness={0.1}
                  clearcoat={1}
                  clearcoatRoughness={0.06}
                />
              </mesh>
              {active && (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.26, 0.006, 16, 64]} />
                  <meshBasicMaterial color="#f5f3ff" transparent opacity={0.5} />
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
    const ahead = curve.getPointAt(Math.min(1, t + CURVE_AHEAD));
    const tangent = curve.getTangentAt(t).normalize();

    // Cinematic follow — pulled back to read the ribbon curve (Atmos-style)
    const back = quality.mobile ? -3.6 : -5.0;
    const side = quality.mobile ? 1.5 : 2.6;
    const lift = quality.mobile ? 1.4 : 1.55;

    desired.current
      .copy(point)
      .addScaledVector(tangent, back)
      .add(new THREE.Vector3(side, lift, quality.mobile ? 2.4 : 3.4));

    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      desired.current.x,
      2.8,
      delta
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      desired.current.y,
      2.8,
      delta
    );
    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      desired.current.z,
      2.8,
      delta
    );

    look.current.lerp(ahead, 1 - Math.exp(-2.8 * delta));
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
    root.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.03;
  });

  return (
    <>
      <color attach="background" args={["#07060f"]} />
      <fog attach="fog" args={["#07060f", 10, 28]} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 7, 4]} intensity={1.15} color="#f8fafc" />
      <pointLight position={[-4, 2, -2]} intensity={0.75} color="#818cf8" />
      <pointLight position={[2, -1, 4]} intensity={0.4} color="#c4b5fd" />
      {!quality.mobile && <Environment preset="city" />}
      <AmbientDust count={Math.floor(quality.particles * 0.5)} radius={8} />
      <group ref={root}>
        <PathRibbon progress={progressRef} quality={quality} />
        <Milestones
          activeIndex={activeIndex}
          progress={progressRef}
          quality={quality}
        />
      </group>
      <CameraRig progress={progressRef} quality={quality} />
      <SceneEffects quality={quality} intensity={0.55} />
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
      camera={{ position: [4, 1.6, 6], fov: fullBleed ? 48 : 42, near: 0.1, far: 80 }}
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
