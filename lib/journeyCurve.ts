import * as THREE from "three";

/**
 * Wide sideways-U opening left (⊃): starts top-left, arcs deep to the right,
 * returns bottom-left — natural timeline silhouette with uneven station spacing.
 */
export function buildJourneyCurve() {
  const anchors = [
    new THREE.Vector3(-3.2, 1.95, 0.25), // start — top-left
    new THREE.Vector3(-1.85, 2.15, 0.4),
    new THREE.Vector3(-0.35, 2.05, 0.5),
    new THREE.Vector3(1.1, 1.55, 0.45), // upper arm toward apex
    new THREE.Vector3(2.35, 0.75, 0.25),
    new THREE.Vector3(2.85, -0.05, 0.05), // right apex (deep of U)
    new THREE.Vector3(2.4, -0.95, -0.15),
    new THREE.Vector3(1.15, -1.7, -0.1), // lower arm returning left
    new THREE.Vector3(-0.4, -2.05, 0.05),
    new THREE.Vector3(-1.9, -2.0, 0.2),
    new THREE.Vector3(-3.15, -1.7, 0.3), // end — bottom-left
  ];

  return new THREE.CatmullRomCurve3(anchors, false, "catmullrom", 0.5);
}

/**
 * Irregular station spacing — clusters and gaps like a real timeline.
 */
export const STATION_TIMES = [
  0.0, // early
  0.09, // web — close after start
  0.22, // fullstack — gap
  0.36, // python
  0.45, // ai — closer pair approaching apex
  0.58, // agency — just past apex
  0.74, // modern — gap on return
  1.0, // enterprise
] as const;

export function milestoneT(index: number) {
  const i = Math.min(Math.max(index, 0), STATION_TIMES.length - 1);
  return STATION_TIMES[i];
}

/** Map even scroll 0→1 through irregular station times */
export function scrollToCurveT(scroll: number) {
  const p = THREE.MathUtils.clamp(scroll, 0, 1);
  const n = STATION_TIMES.length;
  const f = p * (n - 1);
  const i = Math.min(Math.floor(f), n - 2);
  const frac = f - i;
  return THREE.MathUtils.lerp(STATION_TIMES[i], STATION_TIMES[i + 1], frac);
}

export function curveTToStationIndex(t: number) {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < STATION_TIMES.length; i++) {
    const d = Math.abs(STATION_TIMES[i] - t);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

export function curveBounds(curve: THREE.CatmullRomCurve3) {
  const samples = curve.getPoints(128);
  const box = new THREE.Box3().setFromPoints(samples);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  size.x += 1.5;
  size.y += 1.5;
  size.z += 0.9;
  return { box, center, size };
}

export function cameraGoalForProgress(
  curve: THREE.CatmullRomCurve3,
  progress: number,
  mobile: boolean,
  aspect = 1
) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  const point = curve.getPointAt(t);
  const ahead = curve.getPointAt(Math.min(1, t + 0.04));
  const { center, size } = curveBounds(curve);

  const fovDeg = mobile ? 50 : 42;
  const vFov = THREE.MathUtils.degToRad(fovDeg);
  const halfTan = Math.tan(vFov / 2);
  const fitH = size.y / (2 * halfTan);
  const fitW = size.x / (2 * halfTan * Math.max(aspect, 0.4));
  const padding = mobile ? 2.2 : 2.05;
  const dist = Math.max(fitH, fitW, 12) * padding;

  const panelBias = mobile
    ? new THREE.Vector3(0, 0.5, 0)
    : new THREE.Vector3(0.9, 0.05, 0);

  const target = center.clone().add(panelBias).lerp(point, 0.035);

  const position = new THREE.Vector3(
    target.x * 0.08 - (mobile ? 0 : 0.35),
    target.y + (mobile ? 1.4 : 1.15),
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
