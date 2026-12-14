import { bake } from "./assets/detail.js";
import { lodgeArt } from "./assets/lodge-art.js";
import { tracery } from "./assets/tracery.js";
import { hearth } from "./assets/hearth.js";
import * as T from "three";
import { random } from "./math.js";
import { mesh, paint, group, unlit, tube, glow, v, texture } from "./art.js";

// The beam, wall and furniture positions also define the mount and camera colliders.
export function lodges({ scene, objects, halls }, { seed = 823 } = {}) {
  const art = lodgeArt();
  const { timber, boards, plaster, base } = art;
  const gold = paint(0xffc36a, {
      metalness: 0.34,
      roughness: 0.36,
      emissive: 0x382012,
    }),
    dark = paint(0x1d1428),
    light = unlit(0xffe6ab),
    gem = unlit(0x6dffeb);
  const { arc, lancet, wheel, portal, finial } = tracery({
    ...art,
    gold,
    dark,
    light,
    gem,
  });
  const rooms = [];
  const warm = new T.PointLight(0xff8f40, 0, 12, 1.81);
  scene.add(warm);
  halls.forEach((h, index) => {
    const r = random(seed + index),
      root = group(scene, h.x, h.y, h.z),
      inside = group(root);
    root.rotation.y = h.angle;
    const roof = art.roof(h.roof ?? [0xb275ed, 0x45acc9, 0xc56362][index % 3]);
    const dye = h.fabric ?? [0xad4265, 0x328298, 0xce6d3c][index % 3];
    const fabric = art.carpet(dye),
      banner = art.banner(dye);
    function box(parent, mat, x, y, z, w, a, b) {
      const geo = new T.BoxGeometry(w, a, b);
      const { uv, position, normal } = geo.attributes;
      const wood = mat === timber || mat === boards;
      if (wood || mat === base || mat === plaster || mat === fabric) {
        const shift = wood ? r() : 0;
        for (let i = 0; i < uv.count; i++) {
          const px = position.getX(i),
            py = position.getY(i),
            pz = position.getZ(i);
          const side = normal.getX(i),
            top = normal.getY(i);
          let u = side ? pz : px,
            v = top ? pz : py;
          if (mat === fabric) uv.setXY(i, u / w + 0.5, v / 3.37 + 0.5);
          else if (wood) {
            if ((side ? b : w) > (top ? b : a)) [u, v] = [v, u];
            uv.setXY(i, u * 0.56 + shift, v * 0.18 + shift);
          } else
            uv.setXY(
              i,
              (u + (side ? z : x)) * 0.275,
              (v + (top ? z : y)) * 0.275,
            );
        }
      }
      return mesh(parent, geo, mat, x, y, z);
    }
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
          surface.attributes.uv.setXY(
            j * 9 + i,
            ((end - start) * j) / 40,
            -Math.abs(x) * 0.27,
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
        const side = z === start ? -1 : 1;
        const top = bottom + rise * 1.04;
        tube(root, gold, [
          [0, top + 0.31, z, 0.22],
          [0, top + 1.06, z + 0.24 * side, 0.123],
          [0, top + 1.38, z + 0.39 * side, 0.07],
        ]);
        finial(root, 0, top + 1.81, z + 0.39 * side, width > 6 ? 1.12 : 0.66);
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
      box(inside, boards, n * 0.5 - 6.75, 0.028, 0, 0.486, 0.079, 16);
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
        lancet(root, 7.26 * sign, 2.02, z, (sign * Math.PI) / 2, 1.02);
        lancet(inside, 6.72 * sign, 2.02, z, (-sign * Math.PI) / 2, 1.02);
      }
      for (const xx of [2.53, 6.88]) {
        box(root, timber, xx * sign, 3.52, 8, 0.78, 7, 0.94);
        for (const y of [0.54, 4.84, 6.13])
          box(root, gold, xx * sign, y, 8, 0.86, 0.17, 1);
      }
      lancet(root, sign * 4.68, 1.87, 8.27, 0, 1.07);
      lancet(inside, sign * 4.68, 1.87, 7.72, Math.PI, 1.07);
      box(root, base, sign * 4.73, 0.68, 8.04, 4.41, 1.35, 0.66);
      box(root, timber, sign * 4.73, 1.44, 8.04, 4.56, 0.19, 0.8);
      box(root, gold, sign * 4.73, 1.54, 8.04, 4.56, 0.044, 0.82);
      // Paired corbels and pendant lanterns tucked under the eaves.
      arc(
        root,
        gold,
        [
          [6.85 * sign, 3.37, 8.49, 0.04],
          [7.23 * sign, 5.38, 8.57],
          [8.53 * sign, 6.17, 8.67],
          [9.1 * sign, 6.79, 8.76, 0.05],
        ],
        0.103,
      );
      for (const side of [-1, 1]) {
        box(
          root,
          gold,
          sign * 2.81 + side * 0.232,
          2.76,
          8.96,
          0.064,
          0.69,
          0.07,
        );
      }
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
          const cx = tx + 0.16 * Math.sin(dz * 3 + sign);
          mesh(
            inside,
            new T.CylinderGeometry(0.19, 0.13, 0.11, 12),
            gold,
            cx,
            0.986,
            z + dz,
          );
          mesh(
            inside,
            new T.CylinderGeometry(0.09, 0.09, 0.37, 10),
            plaster,
            cx,
            1.19,
            z + dz,
          );
          mesh(
            inside,
            new T.OctahedronGeometry(0.061),
            light,
            cx,
            1.46,
            z + dz,
          ).scale.y = 1.86;
          mesh(
            inside,
            new T.CylinderGeometry(0.168, 0.112, 0.213, 12),
            dark,
            tx - 0.42 * sign,
            1.04,
            z + dz + 0.28,
          );
        }
        box(inside, timber, tx - sign * 1.09, 0.38, z, 0.43, 0.65, 3.44);
      }
      box(inside, banner, sign * 3.91, 3.8, -7.58, 2.21, 4.97, 0.095);
      box(inside, gold, sign * 3.91, 6.31, -7.55, 2.72, 0.103, 0.13);
      for (const side of [-1, 1]) {
        box(
          inside,
          gold,
          sign * 3.91 + side * 0.96,
          3.8,
          -7.516,
          0.036,
          4.96,
          0.026,
        );
        mesh(
          inside,
          new T.OctahedronGeometry(0.102),
          gold,
          sign * 3.91 + side * 0.96,
          1.26,
          -7.49,
        ).scale.y = 2.4;
      }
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
      wheel(root, z, Math.sign(z));
    }
    portal(root);
    gable(10, -9.75, 9.75, 6.05, 8.6);
    gable(4.56, 6, 11.54, 4.91, 2.28);
    box(inside, fabric, 0, 0.085, 1.22, 3.71, 0.03, 13.48);
    for (const sign of [-1, 1])
      box(inside, gold, 1.65 * sign, 0.106, 1.22, 0.078, 0.024, 13.4);
    box(root, base, 0, 7.77, -6.82, 3.07, 15.7, 1.84);
    box(root, timber, 0, 15.55, -6.82, 3.47, 0.36, 2.35);
    // Recessed firebox, dark iron lining, dressed voussoirs and gilded mantel.
    box(inside, dark, 0, 1.29, -5.84, 2.82, 2.57, 0.31);
    box(inside, base, 0, 0.133, -5.59, 3.9, 0.255, 1.53);
    box(inside, base, 0, 2.84, -5.78, 4.05, 0.39, 1.36);
    box(inside, timber, 0, 3.11, -5.74, 4.34, 0.19, 1.44);
    box(inside, gold, 0, 3.21, -5.74, 4.22, 0.045, 1.47);
    for (const d of [-1, 1]) {
      box(inside, base, 1.46 * d, 1.3, -5.73, 0.63, 2.47, 0.91);
      box(inside, timber, 1.38 * d, 4.83, -5.85, 0.24, 3.27, 0.23);
      arc(
        inside,
        gold,
        [
          [0, 3.37, -5.81, 0.1],
          [1 * d, 4.35, -5.81],
          [0.94 * d, 5.32, -5.81],
          [0, 6.23, -5.81, 0.08],
        ],
        0.061,
      );
      for (const y of [0.37, 1.68, 2.54])
        box(inside, gold, 1.46 * d, y, -5.7, 0.71, 0.093, 0.96);
      for (let j = 0; j < 3; j++) {
        const height = 0.23 + r() * 0.36,
          x = d * (1.24 + 0.24 * j);
        box(inside, plaster, x, 3.22 + height / 2, -5.34, 0.14, height, 0.14);
        mesh(
          inside,
          new T.OctahedronGeometry(0.057),
          light,
          x,
          3.32 + height,
          -5.34,
        ).scale.y = 1.93;
      }
    }
    finial(inside, 0, 4.81, -5.59, 0.91);
    for (let j = -4; j <= 4; j++) {
      const a = j * 0.31;
      box(
        inside,
        base,
        1.36 * Math.sin(a),
        1.59 + 0.81 * Math.cos(a),
        -5.56,
        0.46,
        0.54,
        0.69,
      ).rotation.z = -a;
    }
    for (let i = -2; i <= 2; i++) solid(i * 0.52, -6.1, 1.29);
    for (const z of [-5.6, 0, 5.6]) {
      box(inside, timber, 0, 6.35, z, 13.97, 0.39, 0.42);
      box(inside, gold, 0, 6.13, z, 13.97, 0.056, 0.45);
    }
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
      mesh(inside, new T.OctahedronGeometry(0.093), light, x, 4.96, z).scale.y =
        1.7;
      box(inside, gold, x, 4.27, z, 0.25, 0.1, 0.25);
    }
    inside.removeFromParent();
    bake(root);
    bake(inside);
    root.add(inside);
    const fire = hearth({}, { seed: seed + index });
    inside.add(fire.root);
    fire.root.position.set(0, 0.254, -5.32);
    rooms.push({ root, inside, fire });
  });
  const local = v();
  return (p, t) => {
    let nearest = Infinity;
    for (const { root, inside, fire } of rooms) {
      const d = root.position.distanceTo(p);
      inside.visible = d < 69;
      if (!inside.visible || d >= nearest) continue;
      nearest = d;
      const size = root.getWorldScale(local).x;
      warm.position.copy(root.localToWorld(local.set(0, 1.63, -4.18)));
      warm.distance = 13 * size;
      warm.intensity = 29 * fire.update(t) * size ** 1.81;
    }
    if (nearest === Infinity) warm.intensity = 0;
  };
}
