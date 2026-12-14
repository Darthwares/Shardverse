import * as T from "three";
import { random } from "./math.js";
import { mesh, paint, group, unlit, tube, glow, v, texture } from "./art.js";

// The beam, wall and furniture positions also define the mount and camera colliders.
export function lodges({ scene, objects, halls }, { seed = 823 } = {}) {
  const timber = paint(0x542738),
    gold = paint(0xe6a052, { metalness: 0.19 }),
    plaster = paint(0xffcd87),
    base = paint(0x655773),
    dark = paint(0x28192f),
    light = unlit(0xffca66);
  const fires = [],
    rooms = [];
  const warm = new T.PointLight(0xff9e46, 108, 18, 1.76);
  scene.add(warm);
  const shingles = texture(512, (c, s, r) => {
    for (let j = 0; j < 17; j++)
      for (let i = -1; i <= 8; i++) {
        const x = i * 64 + (j % 2) * 32,
          y = (j - 1) * 32,
          k = 115 + 55 * r();
        c.fillStyle = "#332951";
        c.fillRect(x, y, 64, 34);
        const g = c.createLinearGradient(0, y, 0, y + 32);
        g.addColorStop(0, "#645f84");
        g.addColorStop(1, "rgb(" + k + "," + k + ",244)");
        c.fillStyle = g;
        c.fillRect(x + 1, y, 62, 30);
      }
  });
  shingles.wrapS = shingles.wrapT = T.RepeatWrapping;
  shingles.repeat.set(4, 2);
  halls.forEach((h, index) => {
    const r = random(seed + index),
      root = group(scene, h.x, h.y, h.z),
      inside = group(root);
    root.rotation.y = h.angle;
    rooms.push({ root, inside });
    const roof = paint(h.roof ?? [0x743ab8, 0x246985, 0xbc4253][index % 3], {
      map: shingles,
      side: T.DoubleSide,
    });
    const fabric = paint(h.fabric ?? [0x972745, 0x186792, 0xc25724][index % 3]);
    const box = (parent, mat, x, y, z, w, a, b) =>
      mesh(parent, new T.BoxGeometry(w, a, b), mat, x, y, z);
    function solid(x, z, r) {
      const p = root.localToWorld(v(x, 0, z));
      objects.add(p.x, p.z, r);
    }
    const beam = (a, b, width, mat = timber, parent = root) => {
      const d = v(...b).sub(v(...a)),
        mid = v(...a).addScaledVector(d, 0.5);
      const m = box(parent, mat, ...mid.toArray(), width, d.length(), width);
      m.quaternion.setFromUnitVectors(v(0, 1, 0), d.normalize());
    };
    // Both gables have lifted eaves. The larger one covers the entire hall.
    function gable(width, start, end, bottom, rise) {
      const profile = [
        [-1, 0.19],
        [-0.82, 0.1],
        [-0.54, 0.24],
        [-0.24, 0.66],
        [0, 1.04],
        [0.24, 0.66],
        [0.54, 0.24],
        [0.82, 0.1],
        [1, 0.19],
      ];
      const pts = profile.map(([x, y]) => [x * width, bottom + rise * y]);
      const surface = new T.PlaneGeometry(1, 1, 8, 8);
      for (let j = 0; j <= 8; j++)
        for (let i = 0; i <= 8; i++) {
          const [x, y] = pts[i];
          surface.attributes.position.setXYZ(
            j * 9 + i,
            x,
            y + Math.pow((j - 4) / 4, 4) * 0.68,
            start + ((end - start) * j) / 8,
          );
        }
      surface.computeVertexNormals();
      mesh(root, surface, roof);
      for (const z of [start, end]) {
        for (let k = 1; k < pts.length; k++) {
          const a = pts[k - 1],
            b = pts[k];
          beam([a[0], a[1] + 0.54, z], [b[0], b[1] + 0.54, z], 0.49);
          beam(
            [a[0], a[1] + 0.72, z + 0.22],
            [b[0], b[1] + 0.72, z + 0.22],
            0.112,
            gold,
          );
        }
        tube(root, gold, [
          [0, bottom + rise, z, 0.26],
          [0, bottom + rise + 1.45, z + 0.4, 0.16],
          [0, bottom + rise + 2.71, z + 0.9, 0.008],
        ]);
      }
      for (const sign of [-1, 1]) {
        const [x, y] = pts[0];
        tube(root, timber, [
          [sign * x, y + 1.04, start - 0.49, 0.07],
          [sign * x, y, start + 3, 0.24],
          [sign * x, y, end - 3, 0.24],
          [sign * x, y + 1.04, end + 0.49, 0.07],
        ]);
      }
    }
    box(root, base, 0, -1.03, 0, 14.6, 2.08, 16.6);
    for (let n = 0; n < 28; n++)
      box(
        inside,
        paint(new T.Color(0x925237).multiplyScalar(0.63 + 0.42 * r())),
        n * 0.5 - 6.75,
        0.028,
        0,
        0.486,
        0.079,
        16,
      );
    box(root, plaster, 0, 3.44, -8, 14, 6.9, 0.46);
    for (let x = -7; x <= 7; x += 0.5) {
      solid(x, -8, 0.57);
      if (Math.abs(x) >= 2.5) solid(x, 8, 0.56);
    }
    for (const sign of [-1, 1]) {
      const x = 7 * sign;
      for (let z = -8; z <= 8; z += 0.5) solid(x, z, 0.58);
      box(root, plaster, x, 3.45, 0, 0.47, 6.9, 16);
      box(root, plaster, 4.77 * sign, 3.4, 8, 4.54, 6.8, 0.49);
      box(root, timber, x, 1, 0, 0.61, 1.94, 16.3);
      for (const z of [-8, -4, 0, 4, 8]) {
        box(root, timber, x, 3.53, z, 0.86, 7.06, 0.61);
        for (const y of [0.43, 5.62, 6.35])
          box(root, gold, x, y, z, 1, 0.13, 0.69);
      }
      for (const z of [-6, -2, 2, 6]) {
        box(root, dark, x, 3.85, z, 0.64, 3.43, 2.58);
        for (const dz of [-0.52, 0.52])
          for (const dy of [-0.66, 0.66])
            box(root, light, x, 3.85 + dy, z + dz, 0.67, 1.16, 0.88);
      }
      for (const xx of [2.53, 6.88]) {
        box(root, timber, xx * sign, 3.52, 8, 0.78, 7, 0.94);
        for (const y of [0.54, 4.84, 6.13])
          box(root, gold, xx * sign, y, 8, 0.86, 0.17, 1);
      }
      box(root, dark, sign * 4.68, 3.8, 8, 2.47, 2.89, 0.61);
      for (const dx of [-0.48, 0.48])
        for (const dy of [-0.57, 0.57])
          box(root, light, sign * 4.68 + dx, 3.8 + dy, 8, 0.79, 0.99, 0.66);
      beam([2.5 * sign, 3.68, 8.18], [0.54 * sign, 6.07, 8.18], 0.44);
      beam([6.7 * sign, 5, 8.51], [8.94 * sign, 7.63, 8.51], 0.43);
      for (const z of [-6, 0, 6]) {
        beam(
          [sign * 6.76, 4.45, z],
          [sign * 3.6, 6.44, z],
          0.26,
          timber,
          inside,
        );
      }
      const sx = sign * 2.81;
      box(root, gold, sx, 3.44, 8.9, 0.1, 1.46, 0.11);
      mesh(
        root,
        new T.OctahedronGeometry(0.38),
        light,
        sx,
        2.76,
        8.94,
      ).scale.y = 1.6;
      glow(root, 0xff9d36, sx, 2.76, 9, 3.57);
      // Long benches and trestle tables flank the runner.
      for (const z of [-2.6, 3.13]) {
        const tx = sign * 4.1;
        box(inside, timber, tx, 0.84, z, 1.43, 0.16, 3.52);
        for (const dz of [-1.23, 0, 1.23]) {
          solid(tx, z + dz, 1.34);
          box(inside, timber, tx, 0.45, z + dz, 0.94, 0.78, 0.19);
          box(inside, gold, tx, 1.05, z + dz, 0.27, 0.31, 0.27);
        }
        box(inside, timber, tx - sign * 1.09, 0.38, z, 0.43, 0.65, 3.44);
      }
      box(inside, fabric, sign * 3.76, 3.89, -7.62, 1.81, 4.25, 0.09);
      mesh(
        inside,
        new T.OctahedronGeometry(0.58),
        gold,
        sign * 3.76,
        4,
        -7.5,
      ).scale.y = 1.88;
    }
    box(root, plaster, 0, 6.25, 8, 5, 0.98, 0.45);
    box(root, timber, 0, 6.75, 0, 15, 0.49, 17.2);
    const loft = new T.Shape();
    loft.moveTo(-7, 6.95);
    loft.lineTo(-5.4, 8.06);
    loft.lineTo(-2.4, 11.52);
    loft.lineTo(0, 14.36);
    loft.lineTo(2.4, 11.52);
    loft.lineTo(5.4, 8.06);
    loft.lineTo(7, 6.95);
    loft.closePath();
    mesh(
      root,
      new T.ExtrudeGeometry(loft, { depth: 16, bevelEnabled: false }),
      plaster,
      0,
      0,
      -8,
    );
    for (const side of [-1, 1]) {
      beam([side * 4.9, 7, 8.12], [side * 3.14, 10.3, 8.12], 0.26);
      beam([side * 2.4, 7, 8.12], [side * 2.4, 11.46, 8.12], 0.27);
    }
    beam([0, 10.76, 8.18], [0, 14.16, 8.18], 0.31);
    mesh(root, new T.OctahedronGeometry(0.43), light, 0, 12.16, 8.27).scale.y =
      1.74;
    for (const z of [8.29, -8.29]) {
      for (const sign of [-1, 1])
        beam([6.8 * sign, 6.84, z], [0, 13.7, z], 0.48);
      mesh(
        root,
        new T.CylinderGeometry(1.56, 1.56, 0.48, 24),
        gold,
        0,
        9.17,
        z,
      ).rotation.x = Math.PI / 2;
      mesh(
        root,
        new T.CylinderGeometry(1.33, 1.33, 0.53, 24),
        light,
        0,
        9.17,
        z,
      ).rotation.x = Math.PI / 2;
      for (const a of [-0.83, 0.83])
        beam([a, 8.16, z + 0.32], [-a, 10.19, z + 0.32], 0.13);
    }
    gable(10, -9.75, 9.75, 6.05, 8.6);
    gable(4.56, 6, 11.54, 4.91, 2.28);
    box(inside, fabric, 0, 0.085, 1.22, 3.71, 0.03, 13.48);
    for (const sign of [-1, 1])
      box(inside, gold, 1.65 * sign, 0.106, 1.22, 0.078, 0.024, 13.4);
    box(root, base, 0, 7.77, -6.82, 3.07, 15.7, 1.84);
    box(root, timber, 0, 15.55, -6.82, 3.47, 0.36, 2.35);
    box(inside, dark, 0, 1.27, -5.84, 2.36, 2.51, 0.29);
    box(inside, base, 0, 2.68, -5.87, 3.7, 0.37, 1.32);
    for (let i = -2; i <= 2; i++) {
      const m = mesh(
        inside,
        new T.OctahedronGeometry(0.48),
        unlit(i % 2 ? 0xff692a : 0xffb039),
        i * 0.36,
        0.66,
        -5.55,
      );
      fires.push(m);
      solid(i * 0.52, -6.1, 1.29);
    }
    glow(inside, 0xff8735, 0, 1.13, -5.13, 4.62);
    mesh(
      inside,
      new T.TorusGeometry(1.52, 0.091, 6, 24),
      gold,
      0,
      4.41,
      0,
    ).rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      const x = 1.52 * Math.cos(i * 0.7854),
        z = 1.52 * Math.sin(i * 0.7854);
      beam([x, 4.4, z], [0, 6.49, 0], 0.052, timber, inside);
      box(inside, light, x, 4.61, z, 0.17, 0.48, 0.17);
    }
  });
  return (p, t) => {
    let nearest = Infinity;
    for (const { root, inside } of rooms) {
      const d = root.position.distanceTo(p);
      inside.visible = d < 58;
      if (d < nearest) {
        nearest = d;
        warm.position.copy(root.localToWorld(v(0, 3.14, -1.3)));
      }
    }
    warm.intensity = 97 + Math.sin(t * 12) * 8;
    fires.forEach(
      (m, i) => (m.scale.y = 1.4 + 0.54 * Math.sin(t * 10 + i * 3)),
    );
  };
}
