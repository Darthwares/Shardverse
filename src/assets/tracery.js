import * as T from "three";
import { group, mesh, tube, glow } from "../art.js";

// The pointed lights are modelled on both sides of a wall. Their outlines
// have real depth so the carved ribs catch grazing light at sunset.
export function tracery({ timber, gold, dark, light, window, rose, gem }) {
  function arc(parent, mat, coords, thickness = 0.06) {
    tube(
      parent,
      mat,
      coords.map(([x, y, z, s = 1]) => [x, y, z, thickness * s]),
      7,
      4,
    );
  }
  function lancet(parent, x, y, z, rotation, width = 1) {
    const frame = group(parent, x, y, z);
    frame.rotation.y = rotation;
    frame.scale.x = width;
    const shape = new T.Shape();
    shape.moveTo(-1.12, 0);
    shape.lineTo(-1.12, 1.89);
    shape.bezierCurveTo(-1.12, 2.71, -0.43, 3.02, 0, 3.6);
    shape.bezierCurveTo(0.43, 3.02, 1.12, 2.71, 1.12, 1.89);
    shape.lineTo(1.12, 0);
    shape.closePath();
    const pane = new T.ShapeGeometry(shape);
    const { position: p, uv } = pane.attributes;
    for (let i = 0; i < p.count; i++)
      uv.setXY(i, p.getX(i) / 2.24 + 0.5, p.getY(i) / 3.6);
    mesh(frame, pane, dark, 0, -0.08, 0.01).scale.set(1.17, 1.1, 1);
    mesh(frame, pane, window, 0, 0, 0.039).castShadow = false;
    for (const d of [-1, 1]) {
      const path = [
        [1.16 * d, 0, 0.09],
        [1.16 * d, 1.89, 0.09],
        [0.91 * d, 2.68, 0.09],
        [0, 3.69, 0.09],
      ];
      arc(frame, timber, path, 0.126);
      arc(
        frame,
        gold,
        path.map(([a, b]) => [a * 0.972, b, 0.207]),
        0.032,
      );
      arc(
        frame,
        dark,
        [
          [0, 0, 0.09],
          [0.36 * d, 1.02, 0.09],
          [0.51 * d, 1.99, 0.09],
          [0, 2.98, 0.09],
        ],
        0.045,
      );
      arc(
        frame,
        gold,
        [
          [1.34 * d, 0.22, 0.04, 0.1],
          [1.38 * d, 2.25, 0.07],
          [0.65 * d, 3.44, 0.1],
          [0, 4.14, 0.11, 0.04],
        ],
        0.052,
      );
    }
    mesh(frame, new T.BoxGeometry(2.97, 0.19, 0.53), timber, 0, -0.06, 0.12);
    mesh(frame, new T.BoxGeometry(2.86, 0.055, 0.57), gold, 0, 0.052, 0.12);
    mesh(frame, new T.OctahedronGeometry(0.13), gem, 0, 3.58, 0.2).scale.y =
      1.83;
  }
  function wheel(root, z, sign) {
    const g = group(root, 0, 9.58, z);
    g.rotation.y = sign === 1 ? 0 : Math.PI;
    mesh(g, new T.CircleGeometry(1.38, 48), rose, 0, 0, 0.08).castShadow =
      false;
    for (const [rad, thick, mat] of [
      [1.46, 0.17, timber],
      [1.59, 0.055, gold],
      [1.32, 0.047, gold],
      [0.36, 0.035, gold],
    ]) {
      mesh(g, new T.TorusGeometry(rad, thick, 6, 48), mat, 0, 0, 0.1);
    }
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4;
      mesh(
        g,
        new T.OctahedronGeometry(0.145),
        gem,
        1.45 * Math.cos(a),
        1.45 * Math.sin(a),
        0.259,
      ).scale.z = 0.66;
    }
    glow(g, 0xffc573, 0, 0, 0.25, 4, 0.25);
  }
  function portal(root) {
    for (const d of [-1, 1]) {
      const path = [
        [2.42 * d, 0.27, 8.51],
        [2.42 * d, 3.29, 8.51],
        [1.99 * d, 4.77, 8.51],
        [0.78 * d, 5.48, 8.51],
        [0, 6.08, 8.51],
      ];
      arc(root, timber, path, 0.269);
      arc(
        root,
        gold,
        path.map(([x, y]) => [x * 0.943, y - 0.048, 8.742]),
        0.055,
      );
      arc(
        root,
        gold,
        [
          [3.05 * d, 1.08, 8.5, 0.07],
          [3.04 * d, 3.49, 8.56],
          [2.64 * d, 4.81, 8.56],
          [2.74 * d, 5.37, 8.55, 0.04],
        ],
        0.081,
      );
      for (let j = 0; j < 4; j++) {
        const y = 1.14 + 0.61 * j;
        mesh(
          root,
          new T.OctahedronGeometry(0.11),
          gold,
          2.41 * d,
          y,
          8.795,
        ).scale.y = 1.81;
      }
      arc(
        root,
        timber,
        [
          [3.42 * d, 5.22, 8.4],
          [4.7 * d, 6.21, 8.52],
          [6.8 * d, 6.36, 8.51],
          [8.04 * d, 7.14, 8.4, 0.15],
        ],
        0.15,
      );
      arc(
        root,
        gold,
        [
          [0.51 * d, 5.46, 8.81, 0.1],
          [1.97 * d, 5.67, 8.76],
          [2.42 * d, 5.3, 8.7],
          [2 * d, 5.06, 8.65, 0.08],
        ],
        0.064,
      );
    }
    mesh(root, new T.OctahedronGeometry(0.27), gem, 0, 5.67, 8.82).scale.y =
      1.7;
    glow(root, 0x72faff, 0, 5.71, 8.89, 1.84, 0.65);
  }
  function finial(root, x, y, z, size) {
    const g = group(root, x, y, z);
    g.scale.setScalar(size);
    arc(
      g,
      gold,
      [
        [-0.74, 0.74, 0, 0.04],
        [-0.87, 0.12, 0, 0.65],
        [-0.64, -0.42, 0],
        [0, -0.75, 0, 1.54],
        [0.64, -0.42, 0],
        [0.87, 0.12, 0, 0.65],
        [0.74, 0.74, 0, 0.04],
      ],
      0.135,
    );
    mesh(g, new T.OctahedronGeometry(0.244), gem, 0, 0.11, 0).scale.y = 2.1;
    glow(g, 0x7aecff, 0, 0.1, 0.07, 2.54, 0.57);
  }
  return { lancet, wheel, portal, finial, arc };
}
