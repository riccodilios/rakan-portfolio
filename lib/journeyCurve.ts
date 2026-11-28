import * as THREE from "three";
import { journey } from "@/lib/journey";

/**
 * Compact sideways-U (opens toward +X). Bounding box is nearly square so a
 * single overview camera can keep the full track in frame on any aspect ratio.
 */
export function buildJourneyCurve() {
  const n = journey.length;
  // Compact horseshoe — ~4.6 × 4.4 world units
  const anchors = [
    new THREE.Vector3(-0.9, 2.15, 0.45), // top tip
    new THREE.Vector3(-1.85, 1.55, 0.75),
    new THREE.Vector3(-2.25, 0.35, 0.35), // left mid (deep of U)
    new THREE.Vector3(-2.05, -0.85, -0.2),
    new THREE.Vector3(-1.25, -1.85, -0.45), // bottom-left bend
    new THREE.Vector3(0.15, -2.15, -0.15), // bottom
    new THREE.Vector3(1.35, -1.55, 0.3),
    new THREE.Vector3(2.15, -0.25, 0.55), // right tip / end
  ];

  const guide = new THREE.CatmullRomCurve3(anchors, false, "catmullrom", 0.55);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const p = guide.getPointAt(t);
    p.y += Math.sin(t * Math.PI * 1.5) * 0.08;
    p.z += Math.sin(t * Math.PI * 2) * 0.18;
    pts.push(p);
  }

  return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.45);
}

export function milestoneT(index: number) {
  return journey.length === 1 ? 0 : index / (journey.length - 1);
}

export function curveBounds(curve: THREE.CatmullRomCurve3) {
  const samples = curve.getPoints(96);
  const box = new THREE.Box3().setFromPoints(samples);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  // Include station ring radius so framing isn't tight against orbs
  size.x += 1.4;
  size.y += 1.4;
  size.z += 0.8;
  return { box, center, size };
}

/**
 * Always frame the full track. Progress only nudges focus slightly.
 * Distance is derived from viewport aspect so portrait and landscape both fit.
 */
export function cameraGoalForProgress(
  curve: THREE.CatmullRomCurve3,
  progress: number,
  mobile: boolean,
  aspect = 1
) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  const point = curve.getPointAt(t);
  const ahead = curve.getPointAt(Math.min(1, t + 0.05));
  const { center, size } = curveBounds(curve);

  const fovDeg = mobile ? 50 : 44;
  const vFov = THREE.MathUtils.degToRad(fovDeg);
  const halfTan = Math.tan(vFov / 2);
  const fitH = size.y / (2 * halfTan);
  const fitW = size.x / (2 * halfTan * Math.max(aspect, 0.4));
  // Always pull further than geometric fit — bloom + stage chrome eat margin
  const padding = mobile ? 2.35 : 2.2;
  const dist = Math.max(fitH, fitW, 11) * padding;

  const panelBias = mobile
    ? new THREE.Vector3(0, 0.55, 0)
    : new THREE.Vector3(0.85, 0.05, 0);

  const target = center.clone().add(panelBias).lerp(point, 0.04);

  // Slight high angle so the sideways-U reads as a full silhouette
  const position = new THREE.Vector3(
    target.x * 0.1 - (mobile ? 0 : 0.4),
    target.y + (mobile ? 1.6 : 1.35),
    dist
  );

  return { position, target, point, ahead, fov: fovDeg };
}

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
