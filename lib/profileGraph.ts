import { domains } from "@/lib/domains";
import type { Domain } from "@/lib/types";

export type Vec3 = [number, number, number];

export type GraphNode = {
  id: string;
  domain: Domain;
  position: Vec3;
  scale: number;
  relatedIds: string[];
};

export type GraphEdge = {
  id: string;
  from: string;
  to: string;
  strength: number;
};

/** Irregular spatial layout — depth hierarchy, not a flat circle */
export function buildProfileGraph(): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const n = domains.length;
  const nodes: GraphNode[] = domains.map((domain, i) => {
    const golden = Math.PI * (3 - Math.sqrt(5));
    const y = 1 - (i / Math.max(1, n - 1)) * 2;
    const radius = Math.sqrt(1 - y * y) * 2.35 + (i % 3) * 0.18;
    const theta = golden * i + i * 0.15;
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius * 0.95;
    const elev = y * 1.15 + Math.sin(i * 1.7) * 0.25;
    // Hierarchy: systems/software/ai slightly larger
    const scaleBoost = ["systems", "software", "ai"].includes(domain.id)
      ? 1.2
      : ["leadership", "research"].includes(domain.id)
        ? 0.92
        : 1;
    return {
      id: domain.id,
      domain,
      position: [x, elev, z] as Vec3,
      scale: scaleBoost,
      relatedIds: [],
    };
  });

  const byId = Object.fromEntries(nodes.map((node) => [node.id, node]));
  const edgeMap = new Map<string, GraphEdge>();

  for (let i = 0; i < domains.length; i++) {
    for (let j = i + 1; j < domains.length; j++) {
      const a = domains[i];
      const b = domains[j];
      const shared = a.projectSlugs.filter((s) => b.projectSlugs.includes(s));
      if (shared.length === 0) continue;
      const key = `${a.id}::${b.id}`;
      edgeMap.set(key, {
        id: key,
        from: a.id,
        to: b.id,
        strength: Math.min(1, shared.length / 3),
      });
      byId[a.id].relatedIds.push(b.id);
      byId[b.id].relatedIds.push(a.id);
    }
  }

  // Ensure sparse graph still feels connected — link neighbors in layout order
  for (let i = 0; i < nodes.length; i++) {
    const next = nodes[(i + 1) % nodes.length];
    const key = [nodes[i].id, next.id].sort().join("::");
    if (!edgeMap.has(key)) {
      edgeMap.set(key, {
        id: key,
        from: nodes[i].id,
        to: next.id,
        strength: 0.25,
      });
      if (!nodes[i].relatedIds.includes(next.id)) nodes[i].relatedIds.push(next.id);
      if (!next.relatedIds.includes(nodes[i].id)) next.relatedIds.push(nodes[i].id);
    }
  }

  return { nodes, edges: Array.from(edgeMap.values()) };
}

export function curvedConnector(
  a: Vec3,
  b: Vec3,
  lift = 0.55
): Vec3[] {
  const ax = a[0];
  const ay = a[1];
  const az = a[2];
  const bx = b[0];
  const by = b[1];
  const bz = b[2];
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const mz = (az + bz) / 2;
  const len = Math.hypot(mx, my, mz) || 1;
  const mid: Vec3 = [
    mx + (mx / len) * lift,
    my + (my / len) * lift * 0.35 + lift * 0.35,
    mz + (mz / len) * lift,
  ];
  const points: Vec3[] = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    points.push([
      u * u * ax + 2 * u * t * mid[0] + t * t * bx,
      u * u * ay + 2 * u * t * mid[1] + t * t * by,
      u * u * az + 2 * u * t * mid[2] + t * t * bz,
    ]);
  }
  return points;
}
