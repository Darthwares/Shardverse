import { scatterCells } from "./assets/detail.js";
import { passages } from "./crossings.js";
import * as T from "three";
import { air } from "./field.js";
import { color, batch, paint, group, mesh, glow, unlit } from "./art.js";
import {
  road,
  clearing,
  height,
  radius,
  location,
  random,
  TAU,
} from "./world.js";

const { sin, cos } = Math;
// A local palette and a recurring object make each stretch identifiable even
// with the HUD off. Each cluster is independent of the forest's collision seed.
const regions = {
  Mirrorwater: [0x51ffff, 0x1e92bd],
  "Sapphire Strand": [0xb8ebff, 0x6396d5],
  "Duskwind Hollow": [0xffb05b, 0xbe4249],
  "Moonveil Grove": [0xffdf7a, 0xa153a9],
  "Starfall Rise": [0xcb82ff, 0x6253b3],
  "The Wildheart": [0x9dffaf, 0x27906b],
  "Silverleaf Pass": [0xd0fff3, 0x459898],
};

export function wayside(scene, objects, rock) {
  const r = random(4793);
  const stones = [],
    spires = [],
    bands = [],
    poles = [],
    leaves = [],
    ribbons = [];
  const { geo, mat } = rock;
  const bronze = paint(0xbf7b49, { metalness: 0.35, roughness: 0.45 });
  const timber = paint(0x513247);
  const shard = new T.OctahedronGeometry(1);
  const cloth = new T.PlaneGeometry(1, 0.155, 15, 1).translate(0.5, 0, 0);
  const pennant = new T.MeshLambertMaterial({ side: T.DoubleSide });
  const threads = [];
  function marker(x, z) {
    const y = height(x, z),
      zone = location(x, z);
    if (
      !regions[zone] ||
      passages.some((g) => Math.hypot(g.x - x, g.z - z) < 15) ||
      clearing(x, z, 2) ||
      y < 0.08 ||
      road(x, z) < 3.43 ||
      objects.near(x, z).some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 1.1)
    )
      return;
    const [jewel, dye] = regions[zone];
    const pass = zone === "Silverleaf Pass" || zone === "Moonveil Grove";
    const cairn = zone === "Duskwind Hollow" || zone === "The Wildheart";
    const s = 0.81 + r() * 0.55;
    objects.add(x, z, 0.63 * s);
    let top = y - 0.12;
    for (let i = 0; i < (cairn ? 6 : 3); i++) {
      const w = s * (0.62 - 0.076 * i),
        h = w * 0.43;
      stones.push([
        x + 0.06 * sin(i),
        top + h * 0.88,
        z,
        w,
        h,
        w * 0.83,
        r() * TAU,
        color(i % 2 ? 0x767794 : 0x436677),
      ]);
      top += h * 1.68;
    }
    if (pass) {
      poles.push([x, y + 0.96 * s, z, 0.063 * s, 2.48 * s, 0.063 * s, 0]);
      for (const h of [1.3, 1.86, 2.1]) {
        bands.push([x, y + h * s, z, 0.096 * s, 0.061 * s, 0.096 * s, 0]);
      }
      for (let i = 0; i < 2; i++)
        ribbons.push([
          x,
          y + (1.93 - i * 0.23) * s,
          z,
          (1.28 - i * 0.44) * s,
          s,
          s,
          0,
          color(i ? jewel : dye),
        ]);
      top = y + 2.23 * s;
    }
    const size = cairn ? 0.19 : pass ? 0.15 : 0.38;
    spires.push([
      x,
      top + size * s,
      z,
      s * size * 0.53,
      s * size * 1.42,
      s * size * 0.53,
      0,
      color(jewel),
    ]);
    if (!pass && !cairn) {
      for (let k = 0; k < 7; k++) {
        const a = k * 2.4,
          d = 0.32 + r() * 0.31,
          u = x + cos(a) * d,
          v = z - sin(a) * d;
        const h = 0.32 + r() * 0.48;
        spires.push([
          u,
          height(u, v) + h * 0.58,
          v,
          0.13,
          h,
          0.13,
          a,
          color(k % 3 ? jewel : dye),
          0,
          0.47 * -1,
        ]);
      }
    }
    if (!cairn) {
      const bead = glow(scene, jewel, x, top + size * s, z, 1.5, 0.42);
      threads.push({ bead, x, z });
    }
  }
  for (let k = 0; k < 69; k++) {
    const a = (k * TAU) / 69,
      d = radius(a) + (k % 2 ? 1 : -1) * (3.86 + r() * 0.26);
    marker(cos(a) * d, sin(a) * d);
  }
  for (let x = -142; x < 165; x += 19) {
    marker(x, 16 * sin(x / 35) + (r() > 0.53 ? 3.8 : -3.8));
    marker(-35 * sin(x / 50) + 3.84, x);
  }
  // Fallen leaves drift into the edges of the road. Reuse the local color of
  // the offerings to leave a trail of petals between the markers.
  for (let i = 0; i < 1600; i++) {
    const a = r() * TAU,
      d = radius(a) + (r() - 0.5) * 6.3;
    let x = d * cos(a),
      z = d * sin(a);
    if (i % 3 === 0) {
      x = r() * 324 - 162;
      z = 16 * sin(x / 35) + (r() - 0.5) * 6;
    }
    if (clearing(x, z)) continue;
    const palette = regions[location(x, z)];
    if (!palette) continue;
    for (let k = 0; k < 6; k++) {
      const u = x + r() * 0.86,
        v = z + r() * 0.68,
        h = height(u, v),
        w = 0.043 + r() * 0.107;
      if (h < 0) continue;
      const tilt = Math.atan2(height(u, v - 0.1) - height(u, v + 0.1), 0.2);
      leaves.push([
        u,
        h + 0.016,
        v,
        w * 0.42,
        0.014,
        w,
        r() * TAU,
        color(k % 3 ? palette[1] : 0xdd874a).multiplyScalar(0.58 + r() * 0.54),
        tilt,
      ]);
    }
  }
  const stoneCells = scatterCells(scene, geo, mat, stones, 105, true);
  batch(scene, new T.CylinderGeometry(0.76, 1, 1, 8), timber, poles);
  batch(scene, new T.CylinderGeometry(1, 1, 1, 10), bronze, bands);
  batch(scene, shard, paint(0xffffff, { emissive: 0x272139 }), spires);
  const leafCells = scatterCells(scene, shard, paint(0xffffff), leaves, 56);
  const flags = batch(scene, cloth, pennant, ribbons, false);

  // The Drowned Road: pairs of bronze rings trace a lost crossing below the
  // lake. Only the first pair still stands on dry ground.
  const sentinels = [];
  for (let i = 0; i < 6; i++) {
    for (const side of [-1, 1]) {
      if (i === 3 && side === 1) continue;
      const z = 1.45 - 9.2 * i - side * 2.1,
        x = 97 + side * 5.35 + i * 2.86;
      const y = i === 0 ? height(x, z) : -0.54;
      if (i === 0 && road(x, z) < 3.3) continue;
      const g = group(scene, x, y, z);
      const h = i === 0 ? 2.14 : 1.28 + r() * 1.36;
      g.rotation.z = i === 0 ? 0 : side * r() * 0.39;
      g.rotation.y = -0.31;
      objects.add(x, z, 0.78);
      mesh(
        g,
        new T.CylinderGeometry(0.27, 0.52, h + 0.64, 8),
        paint(0x41416c),
        0,
        (h - 0.64) * 0.5,
        0,
      );
      for (const [level, w] of [
        [0.22, 0.53],
        [h - 0.21, 0.34],
        [h, 0.42],
      ]) {
        mesh(
          g,
          new T.CylinderGeometry(w, w * 0.89, 0.115, 8),
          bronze,
          0,
          level,
          0,
        );
      }
      mesh(g, new T.TorusGeometry(0.5, 0.057, 7, 32), bronze, 0, h + 0.51, 0);
      const core = mesh(g, shard, unlit(0x81fffe), 0, h + 0.51, 0);
      core.scale.set(0.131, 0.31, 0.131);
      const aura = glow(g, 0x43faff, 0, h + 0.51, 0, 2);
      sentinels.push({ x, z, i, core, aura });
    }
  }

  const temp = new T.Object3D();
  return (p, t) => {
    stoneCells(p);
    leafCells(p);
    const strength = air.value.length(),
      angle = Math.atan2(-air.value.y, air.value.x);
    const a = cloth.attributes.position;
    for (let j = 0; j < a.count; j++) {
      const u = cloth.attributes.uv.getX(j);
      a.setXYZ(
        j,
        u * (0.72 + 0.28 * Math.min(1, strength / 2)),
        (cloth.attributes.uv.getY(j) - 0.5) * 0.155 -
          (u * u * 0.55) / (strength + 0.26) +
          0.072 * u * sin(u * 11 - t * 6),
        0.11 * u * sin(u * 8 - t * 5),
      );
    }
    a.needsUpdate = true;
    cloth.computeVertexNormals();
    ribbons.forEach(([x, y, z, w, h, d], j) => {
      temp.position.set(x, y, z);
      temp.scale.set(w, h, d);
      temp.rotation.y = angle + 0.1 * sin(x + z + t * 3.6);
      temp.updateMatrix();
      flags.setMatrixAt(j, temp.matrix);
    });
    if (flags) flags.instanceMatrix.needsUpdate = true;
    for (const { bead, x, z } of threads)
      bead.visible = Math.hypot(p.x - x, p.z - z) < 105;
    for (const { x, z, i, core, aura } of sentinels) {
      const near = Math.max(0, 1 - Math.hypot(x - p.x, z - p.z) / 16);
      const pulse = Math.pow(0.5 + 0.5 * cos(t * 2.1 - i * 0.91), 5);
      aura.material.opacity = 0.21 + 0.48 * pulse + 0.46 * near;
      aura.scale.setScalar(1.45 + 1.23 * pulse + 1.1 * near);
      core.rotation.y = t * (1 + near);
    }
  };
}
