import { TAU, clamp, smooth } from "./math.js";
export { TAU, clamp, smooth, random } from "./math.js";
// World coordinates are map units. Speeds and distances are in metres.
export const METRES = 2.65;
export const START = 180,
  RUN = 7,
  MOUNT = 2 * RUN,
  EDGE = 292;
const { sin, cos, hypot, atan2, abs } = Math;
export function radius(a) {
  return (
    START + 14 * sin(5 * a) ** 3 + 6 * (cos(12 * a) - 1) + 3 * (1 - cos(21 * a))
  );
}
// Each hall faces along its local positive Z axis.
export const halls = [
  { name: "Starlight Inn", x: 180, z: -52, y: 9.6, angle: 0 },
  { name: "Northwind Lodge", x: 0, z: -211, y: 5.2, angle: 0 },
  { name: "Amber Hall", x: -206, z: 0, y: 5.8, angle: Math.PI / 2 },
];
export function local(h, x, z) {
  const dx = x - h.x,
    dz = z - h.z;
  return [
    dx * cos(h.angle) - dz * sin(h.angle),
    dx * sin(h.angle) + dz * cos(h.angle),
  ];
}
export function interior(x, z) {
  return halls.find((h) => {
    if (abs(x - h.x) > 9 || abs(z - h.z) > 9) return false;
    const [u, w] = local(h, x, z);
    return abs(u) < 7 && abs(w) < 8;
  });
}
export function clearing(x, z, pad = 0) {
  return halls.some((h) => abs(x - h.x) < 10 + pad && abs(z - h.z) < 10 + pad);
}
export function road(x, z) {
  const a = atan2(z, x),
    d = hypot(x, z) - radius(a);
  return Math.min(
    abs(d),
    abs(x - 180) + Math.max(0, z + 11, -52 - z),
    abs(x) + Math.max(0, z + 145, -211 - z),
    abs(z) + Math.max(0, -206 - x, x + 165),
    abs(x + 35 * sin(z / 50)) + Math.max(0, d),
    abs(z - 16 * sin(x / 35)) + Math.max(0, d),
  );
}
export function shore(x, z) {
  return (
    Math.min(
      hypot((x - 102) * 1.11, z + 50) - 72,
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
    35 * smooth(109, 173, x) * smooth(-100, 51, z) * smooth(119, 33, z) +
    14 * smooth(65, 170, z) * smooth(-60, 40, x) +
    16 * smooth(-80, -168, x) * smooth(-12, 90, z) +
    smooth(2, 32, d) * (5 + 4 * hills + 2 * sin(0.12 * z)) +
    smooth(207, 307, r) * (22 + 14 * hills) +
    0.11 * sin(0.51 * x + 0.31 * z);
  let terrain =
    h +
    (Math.min(h, 0.18 + l * 0.27) - h) * smooth(25, 0, l) * smooth(4, 10, d);
  if (x > 115 && z < 25 && z > -100)
    terrain +=
      (3.3 + Math.max(0, 25 + z * 0.38) - terrain) *
      smooth(115, 173, x) *
      smooth(-100, -52, z) *
      smooth(25, 6, z);
  for (const hall of halls) {
    const q = Math.max(abs(x - hall.x), abs(z - hall.z));
    if (q < 23) terrain += (hall.y - terrain) * smooth(23, 10, q);
  }
  return terrain;
}
// Sample the same two triangles as each 0.8-unit ground quad.
// This keeps small prints flush even where the analytic height bends away.
export function surface(x, z, sample = height) {
  const s = 0.8,
    a = Math.floor(x / s) * s,
    b = Math.floor(z / s) * s,
    u = (x - a) / s,
    w = (z - b) / s;
  const h10 = sample(a + s, b),
    h01 = sample(a, b + s);
  if (u + w < 1) return (1 - u - w) * sample(a, b) + u * h10 + w * h01;
  return (u + w - 1) * sample(a + s, b + s) + (1 - u) * h01 + (1 - w) * h10;
}
export function location(x, z) {
  const room = interior(x, z);
  if (room) return room.name;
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
  add(x, z, r, top = Infinity) {
    for (let i = Math.floor((x - r) / 10); i <= Math.floor((x + r) / 10); i++)
      for (
        let j = Math.floor((z - r) / 10);
        j <= Math.floor((z + r) / 10);
        j++
      ) {
        const key = i * 1000 + j;
        if (!this.cells.has(key)) this.cells.set(key, []);
        this.cells.get(key).push({ x, z, r, top });
      }
  }
  near(x, z) {
    return this.cells.get(Math.floor(x / 10) * 1000 + Math.floor(z / 10)) || [];
  }
}
// Keep the camera and rider above the waterline even over deep lake beds.
export const footing = (x, z) => Math.max(-0.31, height(x, z));
export function leap(p) {
  if (p.lift > 0 || p.vy > 0) return false;
  p.vy = 7.25;
  return true;
}
export function gravity(p, dt) {
  if (!p.vy && !p.lift) return false;
  p.lift = Math.max(0, (p.lift || 0) + dt * (p.vy - 7.75 * dt));
  p.vy = p.lift ? p.vy - 15.5 * dt : 0;
  return !p.lift;
}
export function ride(p, dt, forward, turn, pace, objects, strafe = 0) {
  p.angle += turn * dt * 1.65;
  const rate = pace / Math.max(1, hypot(forward, strafe));
  const step = dt * (p.lift ? 24 : 112);
  p.speed += clamp(rate * forward - p.speed, -step, step);
  p.side ??= 0;
  p.side += clamp(rate * strafe - p.side, -step, step);
  const magnitude = hypot(p.speed, p.side);
  if (magnitude > pace) {
    p.speed *= pace / magnitude;
    p.side *= pace / magnitude;
  }
  const base = footing(p.x, p.z);
  const distance =
    (dt / METRES) * (p.lift ? 1 : 1 - 0.68 * smooth(0, -0.3, base));
  let x = p.x + (-sin(p.angle) * p.speed + cos(p.angle) * p.side) * distance;
  let z = p.z + (-cos(p.angle) * p.speed - sin(p.angle) * p.side) * distance;
  for (const o of objects.near(x, z)) {
    const l = hypot(o.x - x, o.z - z);
    if (l < o.r && l > 0 && !(p.lift > o.top)) {
      x = o.x + ((x - o.x) * o.r) / l;
      z = o.z + ((z - o.z) * o.r) / l;
    }
  }
  const valid = (a, b) => hypot(a, b) < EDGE;
  if (!valid(x, z)) {
    if (valid(x, p.z)) z = p.z;
    else if (valid(p.x, z)) x = p.x;
    else return 0;
  }
  // A jump must not turn an unwalkable cliff into a staircase. Measure the
  // actual resolved displacement, including obstacle pushes and diagonals.
  const dx = x - p.x,
    dz = z - p.z,
    stepLength = hypot(dx, dz);
  if (stepLength < 1e-9) return 0;
  const rise = footing(x, z) - base;
  const grade = rise / stepLength;
  const steep =
    grade > 0.94 ||
    (road(p.x, p.z) > 3 &&
      grade > 0.01 &&
      hypot(
        height(x + 0.15, z) - height(x - 0.15, z),
        height(x, z + 0.15) - height(x, z - 0.15),
      ) > 0.3);
  if (steep) {
    // Keep the tangential component so the rider can skirt a cliff.
    const gx = height(x + 0.15, z) - height(x - 0.15, z);
    const gz = height(x, z + 0.15) - height(x, z - 0.15);
    const dot = (dx * gx + dz * gz) / Math.max(gx * gx + gz * gz, 1e-9);
    x -= gx * dot;
    z -= gz * dot;
    const slide = hypot(x - p.x, z - p.z);
    if (
      slide < 0.12 * stepLength ||
      footing(x, z) - base > 0.01 * slide ||
      !valid(x, z) ||
      objects
        .near(x, z)
        .some((o) => hypot(x - o.x, z - o.z) < o.r && !(p.lift > o.top))
    )
      return 0;
  } else if (!p.lift && grade >= -0.94) {
    const effort = smooth(road(p.x, p.z) < 3 ? 0.59 : 0.17, 0.94, abs(grade));
    const fraction = 1 - effort * (grade > 0 ? 0.63 : 0.31);
    x = p.x + dx * fraction;
    z = p.z + dz * fraction;
  }
  const moved = hypot(x - p.x, z - p.z);
  const delta = footing(x, z) - base;
  // On a ledge, preserve absolute altitude and let gravity take over. Jump
  // height is also world-relative, so descending terrain cannot pull us down.
  if (p.lift > 0 || delta < -0.94 * moved) {
    p.lift = Math.max(0, (p.lift || 0) - delta * METRES);
    p.vy ??= 0;
    if (!p.lift) p.vy = 0;
  }
  p.x = x;
  p.z = z;
  return moved * METRES;
}
