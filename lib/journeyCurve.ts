import * as THREE from "three";
import { journey } from "@/lib/journey";

/**
 * Wide horizontal exhibition path — designed to fill a camera at z≈5.5 looking
 * toward the active point, with the editorial panel occupying the left margin.
 */
export function buildJourneyCurve() {
  const pts: THREE.Vector3[] = [];
  const n = journey.length;

  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    // Span ~14 units in X with a clear S in depth
    const x = THREE.MathUtils.lerp(-6.5, 6.5, t);
    const y =
      Math.sin(t * Math.PI) * 0.85 +
      Math.sin(t * Math.PI * 2.15) * 0.28;
    const z =
      Math.sin(t * Math.PI * 1.05) * 2.1 +
      Math.cos(t * Math.PI * 0.55) * 0.35;
    pts.push(new THREE.Vector3(x, y, z));
  }

  return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
}

export function milestoneT(index: number) {
  return journey.length === 1 ? 0 : index / (journey.length - 1);
}

export function cameraGoalForProgress(
  curve: THREE.CatmullRomCurve3,
  progress: number,
  mobile: boolean
) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  const point = curve.getPointAt(t);
  const ahead = curve.getPointAt(Math.min(1, t + 0.05));

  // Pull further back so several stations + curve fill the stage
  const dist = mobile ? 8.4 : 8.0;
  const lift = mobile ? 2.1 : 1.9;
  const sideBias = mobile ? 0.05 : -0.4;

  const far = curve.getPointAt(Math.min(1, t + 0.18));
  const position = new THREE.Vector3(
    point.x * 0.12 + far.x * 0.1 + sideBias,
    point.y + lift,
    point.z * 0.08 + dist
  );
  const target = new THREE.Vector3(
    point.x * 0.35 + ahead.x * 0.35 + far.x * 0.3,
    point.y * 0.35 + ahead.y * 0.35 + far.y * 0.3 + 0.1,
    point.z * 0.35 + ahead.z * 0.35 + far.z * 0.3
  );

  return { position, target, point, ahead };
}

/** Distinct station identities within one design system */
export const STATION_VARIANTS = [
  { core: 0.16, ringA: 0.34, ringB: 0.48, tilt: 0.25, satellites: 2 },
  { core: 0.14, ringA: 0.32, ringB: 0.52, tilt: 0.55, satellites: 3 },
  { core: 0.17, ringA: 0.36, ringB: 0.5, tilt: 0.9, satellites: 2 },
  { core: 0.15, ringA: 0.33, ringB: 0.55, tilt: 1.15, satellites: 4 },
  { core: 0.18, ringA: 0.38, ringB: 0.54, tilt: 0.4, satellites: 3 },
  { core: 0.15, ringA: 0.35, ringB: 0.5, tilt: 0.75, satellites: 2 },
  { core: 0.16, ringA: 0.37, ringB: 0.56, tilt: 1.05, satellites: 3 },
  { core: 0.19, ringA: 0.4, ringB: 0.58, tilt: 0.2, satellites: 4 },
] as const;
