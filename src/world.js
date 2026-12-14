// World coordinates are map units. Speeds and distances are in metres.
export const METRES = 1.75;
export const TAU = Math.PI * 2,
  START = 180,
  RUN = 7,
  MOUNT = 2 * RUN,
  EDGE = 292;
const { sin, cos, hypot, atan2, abs } = Math;
export const clamp = (x, l, h) => Math.min(h, Math.max(l, x));
export function smooth(l, h, x) {
  const v = clamp((x - l) / (h - l), 0, 1);
  return v * v * (3 - 2 * v);
}
export function random(seed) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export function radius(a) {
  return (
    START + 14 * sin(5 * a) ** 3 + 6 * (cos(12 * a) - 1) + 3 * (1 - cos(21 * a))
  );
}
export function road(x, z) {
  const a = atan2(z, x),
    d = hypot(x, z) - radius(a);
  return Math.min(
    abs(d),
    abs(x + 35 * sin(z / 50)) + Math.max(0, d),
    abs(z - 16 * sin(x / 35)) + Math.max(0, d),
  );
}
export function shore(x, z) {
  return (
    Math.min(
      hypot((x - 119) * 1.14, z + 22) - 52,
      Math.max(hypot(x + 100, (z - 21) * 0.8) - 48, 19 - hypot(x + 96, z - 12)),
      x + 240 + 14 * sin(z * 0.04),
      abs(x - 83 - 15 * sin(z / 23)) - 8 + Math.max(0, -z - 110),
      abs(x - 110 - 0.43 * z - 19 * cos(z * 0.05)) - 6 + Math.max(0, -z),
      hypot(x + 10, z - 96) - 38,
    ) +
    1.4 * sin(0.31 * x + 0.22 * z) +
    sin(0.43 * z)
  );
}
export function height(x, z) {
  const d = road(x, z),
    l = shore(x, z),
    r = hypot(x, z);
  const hills =
    sin(0.071 * x + 0.044 * z) * cos(0.058 * z) +
    0.36 * cos(0.21 * x) * sin(0.13 * z);
  const base =
    3.48 + 1.6 * sin(z * 0.052 + x * 0.023) + 1.4 * cos(x * 0.076 + z * 0.035);
  const h =
    base +
    smooth(2, 32, d) * (5 + 4 * hills + 2 * sin(0.12 * z)) +
    smooth(207, 307, r) * (22 + 14 * hills) +
    0.11 * sin(0.51 * x + 0.31 * z);
  return (
    h + (Math.min(h, 0.18 + l * 0.27) - h) * smooth(25, 0, l) * smooth(4, 10, d)
  );
}
export function location(x, z) {
  if (x < -208) return "Sapphire Strand";
  if (shore(x, z) < 14) return "Mirrorwater";
  if (hypot(x, z) < 92) return "The Wildheart";
  if (z < -105) return "Starfall Rise";
  if (x < -75) return "Duskwind Hollow";
  if (z > 95) return "Silverleaf Pass";
  return "Moonveil Grove";
}
export function follow(p, dt) {
  // Aim ahead along the winding outer road, independent of camera orbit.
  const a = atan2(p.z, p.x),
    r = radius(a),
    b = a - 5 / hypot(r, (radius(a + 0.001) - radius(a - 0.001)) * 500);
  const target = atan2(p.x - radius(b) * cos(b), p.z - radius(b) * sin(b));
  const delta = atan2(sin(target - p.angle), cos(target - p.angle));
  p.angle += clamp(delta, -dt * 2.1, dt * 2.1);
  return Math.max(0, cos(delta));
}
export class Obstacles {
  cells = new Map();
  add(x, z, r) {
    for (let i = Math.floor((x - r) / 10); i <= Math.floor((x + r) / 10); i++)
      for (
        let j = Math.floor((z - r) / 10);
        j <= Math.floor((z + r) / 10);
        j++
      ) {
        const key = i * 1000 + j;
        if (!this.cells.has(key)) this.cells.set(key, []);
        this.cells.get(key).push({ x, z, r });
      }
  }
  near(x, z) {
    return this.cells.get(Math.floor(x / 10) * 1000 + Math.floor(z / 10)) || [];
  }
}
export function ride(p, dt, forward, turn, pace, objects) {
  p.angle += turn * dt * 1.65;
  const target = pace * forward,
    delta = target - p.speed;
  p.speed += clamp(delta, -dt * 40, dt * 40);
  const dist = (p.speed * dt) / METRES;
  let x = p.x - Math.sin(p.angle) * dist,
    z = p.z - Math.cos(p.angle) * dist;
  for (const o of objects.near(x, z)) {
    const l = hypot(o.x - x, o.z - z);
    if (l < o.r && l > 0) {
      x = o.x + ((x - o.x) * o.r) / l;
      z = o.z + ((z - o.z) * o.r) / l;
    }
  }
  const valid = (a, b) => hypot(a, b) < EDGE && height(a, b) > -0.24;
  if (!valid(x, z)) {
    if (valid(x, p.z)) z = p.z;
    else if (valid(p.x, z)) x = p.x;
    else return 0;
  }
  const moved = hypot(x - p.x, z - p.z);
  p.x = x;
  p.z = z;
  return moved * METRES;
}
