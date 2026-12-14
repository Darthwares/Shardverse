import { height, radius, road, smooth, local } from "./world.js";

// Express the passage in road coordinates. +Z runs along the trail.
export function crossing(curve, t, width) {
  const [x, z] = curve(t);
  const [x0, z0] = curve(t - 0.001),
    [x1, z1] = curve(t + 0.001);
  return { x, z, y: height(x, z), angle: Math.atan2(x1 - x0, z1 - z0), width };
}
export const ring = (a) => [radius(a) * Math.cos(a), radius(a) * Math.sin(a)];
export const northTrail = (z) => [-35 * Math.sin(z / 50), z];
export const passages = [
  crossing(ring, 2.45, 7),
  crossing(northTrail, -131, 6.4),
];

export function pointAt(g, across, along) {
  return [
    g.x + Math.cos(g.angle) * across + Math.sin(g.angle) * along,
    g.z - Math.sin(g.angle) * across + Math.cos(g.angle) * along,
  ];
}

export function shelterAt(x, z) {
  for (const g of passages) {
    if (Math.abs(x - g.x) > 14 || Math.abs(z - g.z) > 14) continue;
    const [u, v] = local(g, x, z);
    return smooth(7, 4, Math.abs(u)) * smooth(9, 5, Math.abs(v));
  }
  return 0;
}

export function registerRoots(objects) {
  for (const g of passages)
    for (const side of [-1, 1]) {
      for (const [across, along, r] of [
        [10, 0, 5.6],
        [10, -4, 4.7],
        [10, 4, 4.7],
        [11, -8, 3],
        [11, 8, 3],
        [15, 0, 3.5],
      ]) {
        const [x, z] = pointAt(g, side * across, along);
        objects.add(x, z, r);
      }
    }
}

// road() is a paint mask. On tight bends it overstates the available space.
// Sample the footprint so roots and solid props respect the full verge.
export function clearsRoad(x, z, extent, margin = 3.4) {
  const center = road(x, z);
  if (center < margin || center < extent + margin) return false;
  if (center > margin + extent * 2.2) return true;
  const samples = Math.ceil(6.3 * extent) + 8;
  for (let i = 0; i < samples; i++) {
    const a = (i * 2 * Math.PI) / samples;
    if (road(x + extent * Math.cos(a), z + extent * Math.sin(a)) < margin)
      return false;
  }
  return true;
}
