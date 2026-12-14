import { bake, scatterCells } from "./assets/detail.js";
import * as T from "three";
import {
  group,
  mesh,
  tube,
  paint,
  unlit,
  glow,
  batch,
  texture,
} from "./art.js";
import { height, TAU, random, radius } from "./world.js";
export function landmarks(scene, objects) {
  const stone = paint(0x8889b1),
    gold = paint(0xba8757, { metalness: 0.24 }),
    rune = unlit(0x78ffff);
  const crystal = paint(0x5ffaff, { emissive: 0x22bfc9, flatShading: true });
  const gems = [];
  const r = random(663);
  function pillar(root, x, z, h) {
    const g = group(root, x, 0, z);
    for (const [y, w, d, l, mat] of [
      [-0.3, 1.03, 1.38, 2.6, stone],
      [1.18, 0.94, 1.05, 0.42, stone],
      [1.51, 0.78, 0.87, 0.18, gold],
      [h / 2 + 0.72, 0.57, 0.76, h - 1.53, stone],
      [h - 0.52, 0.62, 0.62, 0.14, gold],
      [h, 0.91, 0.6, 0.55, stone],
      [h + 0.33, 0.95, 0.95, 0.14, gold],
      [h + 0.52, 0.68, 0.89, 0.29, stone],
    ]) {
      mesh(g, new T.CylinderGeometry(w, d, l, 9), mat, 0, y, 0);
    }
    const tip = mesh(g, new T.OctahedronGeometry(0.43), rune, 0, h + 1.28, 0);
    tip.scale.y = 1.93;
    glow(g, 0x43ffff, 0, h + 1.24, 0.12, 4);
    for (const side of [-1, 1])
      mesh(
        g,
        new T.BoxGeometry(0.08, h - 2.9, 0.055),
        rune,
        0,
        h * 0.5 + 0.48,
        0.666 * side,
      );
    const p = g.getWorldPosition(new T.Vector3());
    objects.add(p.x, p.z, 1.85);
    bake(g);
  }
  // Two spires curl around the suspended moon at the eastern pass.
  const gate = group(scene, 159, height(159, -75) - 1.45, -75);
  gate.rotation.y = -0.13;
  gate.scale.setScalar(1.13);

  for (const side of [-1, 1]) {
    pillar(gate, 7.65 * side, 0, 12.3);
    const arc = (mat, nodes) =>
      tube(
        gate,
        mat,
        nodes.map(([x, y, z, r]) => [x * side, y, z, r]),
        12,
        5,
        0.036,
      );
    arc(stone, [
      [8, 1, 0, 1.41],
      [7.68, 5, 0, 0.99],
      [6.9, 8, 0, 0.84],
      [5.2, 10.8, 0, 0.68],
      [1.7, 13.52, 0, 0.44],
      [0, 15.8, 0, 0.16],
      [0, 17.4, 0, 0.01],
    ]);
    arc(stone, [
      [7.6, 7, 0, 0.86],
      [8.8, 10.5, 0, 0.62],
      [8.84, 13.9, 0, 0.4],
      [7.32, 18.7, 0, 0.008],
    ]);
    arc(gold, [
      [6.65, 3.5, 0.48, 0.17],
      [6.16, 7.55, 0.48, 0.14],
      [4.73, 10.34, 0.48, 0.134],
      [1.24, 13.23, 0.33, 0.11],
      [0, 15.5, 0.2, 0.018],
    ]);
    arc(rune, [
      [7.48, 4.2, 0.95, 0.066],
      [6.68, 8, 0.81, 0.066],
      [5.14, 10.77, 0.68, 0.066],
      [1.73, 13.5, 0.445, 0.041],
      [0.05, 15.78, 0.161, 0.017],
    ]);
    arc(gold, [
      [7.66, 5.2, 0.72, 0.22],
      [9.4, 10, 0.13, 0.26],
      [9.5, 14.5, 0.1, 0.15],
      [8.84, 17.3, 0, 0.001],
    ]);
    arc(stone, [
      [7.5, 8, 0, 0.65],
      [9.86, 6, 0, 0.6],
      [11.94, 1, 0, 0.24],
      [14, -1, 0, 0.01],
    ]);
    for (let n = 0; n < 3; n++) {
      const y = 4.04 + n * 1.1,
        x = side * (7.72 - n * 0.18);
      const gem = mesh(gate, new T.OctahedronGeometry(0.23), rune, x, y, 1.04);
      gem.scale.y = 1.8;
      glow(gate, 0x48efff, x, y, 1.22, 1.94, 0.83);
    }
  }
  const crescent = mesh(
    gate,
    new T.TorusGeometry(1.66, 0.175, 8, 54, Math.PI * 1.52),
    gold,
    0,
    11.6,
    0.1,
  );
  crescent.rotation.z = Math.PI * 0.74;
  const jewel = mesh(
    gate,
    new T.OctahedronGeometry(0.67),
    crystal,
    0,
    11.52,
    0.1,
  );
  jewel.scale.y = 1.88;
  glow(gate, 0x48fcff, 0, 11.54, 0.43, 6.2);
  for (let j = 0; j < 3; j++) {
    const drop = mesh(
      gate,
      new T.OctahedronGeometry(0.21 - j * 0.036),
      rune,
      0,
      9.16 - 0.84 * j,
      0.04,
    );
    drop.scale.y = 2;
  }
  // The lake shrine and its reflection of light on the surface.
  const site = group(scene, 115, 0, -58);
  objects.add(115, -58, 9.44);
  site.rotation.y = 0.8;
  site.scale.setScalar(1.45);

  for (const side of [-1, 1]) {
    for (const [x, z] of [
      [side * 6.4, 0],
      [side * 10, 2],
      [side * 13, 4],
    ]) {
      objects.add(
        115 + 1.45 * (x * Math.cos(0.8) + z * Math.sin(0.8)),
        -58 + 1.45 * (z * Math.cos(0.8) - x * Math.sin(0.8)),
        1.73,
      );
    }
    pillar(site, side * 6.4, 0, 8);
    pillar(site, side * 10, 2, 4.3);
    pillar(site, side * 13, 4, 2.9);
  }
  for (const [radius, width, mat] of [
    [6.4, 0.64, stone],
    [6.95, 0.14, gold],
    [5.78, 0.1, rune],
    [5.24, 0.042, rune],
  ]) {
    mesh(
      site,
      new T.TorusGeometry(radius, width, 8, 52, Math.PI),
      mat,
      0,
      8,
      0,
    );
  }
  for (let i = 0; i < 5; i++)
    mesh(
      site,
      new T.CylinderGeometry(6 - i * 0.71, 6.22 - i * 0.71, 0.5, 24),
      stone,
      0,
      i * 0.45,
      0,
    );
  const stoneShard = mesh(
    site,
    new T.OctahedronGeometry(1.35),
    crystal,
    0,
    6,
    0,
  );
  stoneShard.scale.y = 2.41;
  gems.push(stoneShard);
  glow(site, 0x18fff8, 0, 6, 1, 13, 0.85);
  const wellLight = new T.PointLight(0x21fff9, 165, 17, 1.5);
  wellLight.position.set(0, 3.1, 1);
  site.add(wellLight);
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const ring = mesh(
      site,
      new T.RingGeometry(6, 6.11, 80).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        color: 0x86ffff,
      }),
      0,
      0.05,
      0,
    );
    rings.push(ring);
  }
  for (const a of [-1.48, -2.74, 1.73, 0.82]) {
    const d = radius(a),
      x = d * Math.cos(a),
      z = d * Math.sin(a);
    const g = group(scene, x, height(x, z) - 0.7, z);
    g.rotation.y = -a;

    for (const side of [-1, 1]) pillar(g, 6.5 * side, 0, 4.9 + 2.5 * r());
  }
  const pebbles = [];
  for (let i = 0; i < 8600; i++) {
    const a = r() * TAU,
      d = radius(a) + (r() - 0.5) * 7.8;
    const x = d * Math.cos(a),
      z = d * Math.sin(a),
      s = 0.018 + r() ** 3 * 0.13;
    pebbles.push([
      x,
      height(x, z) + 0.009,
      z,
      s,
      0.027,
      s * 0.66,
      r() * TAU,
      new T.Color([0x88636f, 0x725661, 0xcd9f79, 0xc17f89][i % 4]),
    ]);
  }
  const pebbleCells = scatterCells(
    scene,
    new T.DodecahedronGeometry(1),
    paint(0xffffff),
    pebbles,
    74,
  );
  return (p, t) => {
    pebbleCells(p);
    for (const gem of gems) {
      gem.rotation.y = 0.65 * t;
      gem.position.y = 6 + Math.sin(2 * t) * 0.31;
    }
    rings.forEach((ring, i) => {
      const phase = (t * 0.24 + i / 3) % 1;
      ring.scale.setScalar(1 + phase * 0.76);
      ring.material.opacity = (1 - phase) * 0.6;
    });
  };
}
