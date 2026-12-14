import { sway } from "../field.js";
import * as T from "three";
import { TAU, random } from "../math.js";
import { paint, texture, merge, sweep, v } from "../art.js";
const { sin, cos, PI } = Math;
function bark() {
  return texture(512, (c, s, r) => {
    c.fillStyle = "#66506a";
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < 1900; i++) {
      let x = r() * s,
        y = r() * s,
        w = r() ** 4 * 12 + 1,
        len = 15 + r() * 230;
      c.strokeStyle =
        r() < 0.53 ? "rgba(21,12,43,.34)" : "rgba(186,125,151,.23)";
      c.lineWidth = w;
      for (let j = -1; j <= 1; j++)
        for (let k = -1; k <= 0; k++) {
          c.beginPath();
          for (let l = 0; l < len; l += 6) {
            const h = y + l;
            c.lineTo(
              x +
                j * s +
                9 * sin(((h * TAU) / s) * 2 + sin(x * 0.026)) +
                4 * sin((6 * h * TAU) / s + x * 0.023) +
                r() * 1.5,
              h + k * s,
            );
          }
          c.stroke();
        }
    }
  });
}
function leafCloud() {
  return texture(512, (c, s, r) => {
    for (let i = 0; i < 210; i++) {
      const a = r() * TAU,
        d = Math.sqrt(r()),
        x = 256 + 190 * cos(a) * d,
        y = 242 + 163 * sin(a) * d;
      const shade = 56 + r() * 95 + i * 0.28;
      for (let j = 0; j < 14; j++) {
        const b = r() * TAU,
          q = r() * 50,
          l = 8 + r() * 17,
          k = shade + r() * 42;
        c.fillStyle = "rgb(" + k + "," + k + "," + k + ")";
        c.beginPath();
        c.ellipse(
          x + cos(b) * q,
          y + sin(b) * q,
          l * 0.41,
          l,
          b + PI / 2,
          0,
          TAU,
        );
        c.fill();
      }
    }
  });
}
function tree(r, archWidth) {
  const x = r() * 4 - 2,
    z = r() * 4 - 2;
  const wood = [
    sweep(
      [
        ...(archWidth
          ? [
              [0, 13 / archWidth, 0, 0.3],
              [0, 16 / archWidth, 0, 1.05],
            ]
          : [
              [0, -6.2, 0, 1.54],
              [0, -2.4, 0, 2.31],
              [0, -1.6, 0, 2.48],
              [0, 0.2, 0, 1.97],
            ]),
        [x * 0.45, 3, 0, 1.37],
        [x, 7, z, 1.24],
        [x * 0.7, 12, z * 1.4, 1],
        [x + 1, 17, z, 0.57],
        [x + 3, 20, z, 0.05],
      ],
      24,
      3,
      0.155,
    ),
  ];
  const crowns = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + r() * 0.42,
      u = cos(a),
      w = sin(a),
      d = 2.54 + r() * 0.91;
    if (!archWidth)
      wood.push(
        sweep(
          [
            [x * 0.38, 3 + r() * 2, 0, 0.27],
            [u, 1.4, w, 0.74],
            [u * 2, 0.35, w * 2, 0.64],
            [d * u, -0.65, d * w, 0.27],
            [(d + 0.6) * u, -2.65, (d + 0.6) * w, 0.01],
          ],
          8,
          2,
          0.14,
        ),
      );
    const b = 6.5 + i * 1.14 + r() * 2,
      l = 4 + r() * 5;
    const end = [x + u * l, b + 3 + r() * 2, z + w * l];
    wood.push(
      sweep(
        [
          [x * 0.85, b - 1, z, 0.81],
          [x + u * 1.9, b + 1.3, z + w * 1.9, 0.61],
          [x + u * l * 0.75, b + 2.2, z + w * l * 0.75, 0.36],
          [...end, 0.08],
        ],
        9,
        2,
        0.09,
      ),
    );
    wood.push(
      sweep(
        [
          [x + u * l * 0.57, b + 2, z + w * l * 0.57, 0.34],
          [end[0] - w * 2, b + 3, end[2] + u * 2, 0.17],
          [end[0] - w * 3, b + 5, end[2] + u * 3, 0.01],
        ],
        6,
        2,
      ),
    );
    crowns.push(end);
  }
  const leaves = [];
  for (const [cx, cy, cz] of crowns) {
    for (let k = 0; k < 11; k++) {
      const a = k * 2.4;
      leaves.push(
        new T.PlaneGeometry(7 + r() * 4, 5 + r() * 3)
          .rotateX(-0.2 - r() * 1.5)
          .rotateY(a)
          .translate(cx + cos(a) * 3, cy + r() * 3 - 1, cz + sin(a) * 3),
      );
    }
  }
  return [merge(wood), merge(leaves)];
}
function fern(r) {
  const list = [];
  for (let j = 0; j < 12; j++) {
    const a = j * 2.4,
      l = 0.52 + r() * 0.57,
      tilt = 0.28 + r() * 0.78;
    const pos = (t, x = 0) =>
      v(x, l * (Math.sin(t * 1.95) * tilt + 0.05), l * t).applyAxisAngle(
        v(0, 1, 0),
        a,
      );
    const b = [];
    for (let i = 0; i < 12; i++) {
      const t = i / 12,
        p = pos(t);
      b.push([...p.toArray(), 0.012 * (1 - t)]);
      if (i > 1)
        for (const side of [-1, 1]) {
          const pt = pos(t + 0.09, 0.18 * sin(PI * t) * side);
          list.push(
            sweep(
              [
                [...p.toArray(), 0.012],
                [...pt.toArray(), 0.037, 0.013],
                [...pos(t + 0.17, 0.22 * sin(PI * t) * side).toArray(), 0.001],
              ],
              3,
              1,
            ),
          );
        }
    }
    list.push(sweep(b, 3, 1));
  }
  return merge(list);
}

export function woodland({ climate }, { seed = 302, variants = 4 } = {}) {
  const r = random(seed),
    map = bark(),
    leaf = leafCloud();
  const wood = paint(0xffffff, {
    map,
    bumpMap: map,
    bumpScale: 1.7,
    vertexColors: true,
  });
  function foliage(map) {
    const mat = paint(0xffffff, { map, side: T.DoubleSide, alphaTest: 0.44 });
    mat.onBeforeCompile = (s) => {
      s.uniforms.season = climate.seasonIndex;
      s.uniforms.frost = climate.snow;
      s.vertexShader =
        "uniform float season;uniform float frost;\n" +
        s.vertexShader.replace(
          "#include <color_vertex>",
          `#include <color_vertex>
 float variation=fract(instanceMatrix[3].x*.157+instanceMatrix[3].z*.233);
  if(season==1.)vColor.rgb=mix(vec3(.012,.088,.139),vec3(.11,.47,.24),variation);
 if(season==2.)vColor.rgb=mix(vec3(.55,.026,.052),vec3(1.,.52,.052),variation);
 vColor.rgb=mix(vColor.rgb,vec3(.49,.68,.94),frost*.93);
 `,
        );
      sway(s, "tree");
    };
    return mat;
  }
  const crowns = foliage(leaf);
  const fernMat = paint(0xffffff);
  fernMat.onBeforeCompile = (s) => sway(s, "fern");

  const types = Array.from({ length: variants }, () => tree(r)),
    frond = fern(r);

  const farTrunk = sweep(
    [
      [0, -6, 0, 1.54],
      [0, -1, 0, 2.3],
      [0.4, 2, 0, 1.4],
      [-0.38, 6, 0.4, 1.27],
      [0.38, 12, -0.34, 1.1],
      [0, 18, 1, 0.45],
    ],
    8,
    1,
    0.08,
  );
  const distantLeaves = merge(
    Array.from({ length: 12 }, (_, k) =>
      new T.PlaneGeometry(15, 10)
        .rotateX(-0.5)
        .rotateY(k * 2.4)
        .translate(5 * cos(k * 2.4), 13 + k * 0.6, 5 * sin(k * 2.4)),
    ),
  );
  const farWood = paint(0x4e395c, { map });

  return {
    wood,
    crowns,
    fernMat,
    types,
    frond,
    farTrunk,
    distantLeaves,
    farWood,
    random: r,
  };
}
// Keep the canopy and its high boughs. Two fluted root fans meet beneath
// the upper trunk, leaving a true opening from both approaches at every LOD.
export function archTree(width, seed) {
  const [trunk, leaves] = tree(random(seed), width);
  const parts = [trunk.scale(width, width * 1.24, width)];
  for (const s of [-1, 1]) {
    const rib = (nodes, n = 16, flute = 0.065) =>
      parts.push(
        sweep(
          nodes.map(([x, y, z, ...r]) => [s * x, y, z, ...r]),
          n,
          5,
          flute,
        ),
      );
    rib(
      [
        [10.7, -13, 0, 5.2, 7],
        [10, -1, 0, 5, 8],
        [9.5, 6, 0, 4.7, 7.2],
        [8.2, 11, 0.16 * s, 4.4, 7.5],
        [5.6, 15, 0, 5, 8],
        [2.8, 20, 0, 5.8, 8],
        [1, 25, 0, 5, 6],
      ],
      32,
    );
    rib(
      [
        [22, -10, 0, 0.3],
        [16, -1, 0, 3, 3.8],
        [13, 5, 0, 3.2, 4],
        [9, 14, 1, 3, 3],
        [3, 28, 0, 1],
      ],
      12,
    );
    for (const f of [-1, 1]) {
      rib([
        [13, -11, 14 * f, 0.4],
        [11, 0, 8 * f, 2.8],
        [10, 5, 6 * f, 3.2],
        [8, 13, 5 * f, 2.9],
        [4, 19, 6 * f, 2.8],
        [s * 1.5, 28, 4 * f, 0.8],
      ]);
      rib(
        [
          [8, -9, 11 * f, 0.2],
          [7, 0, 6 * f, 1.8],
          [6, 6, 5 * f, 1.48],
          [5, 10, 5 * f, 1.45],
          [2, 13, 6 * f, 1.45],
          [-2, 16, 6.8 * f, 1],
          [-5, 21, 4 * f, 0.25],
        ],
        12,
      );
    }
  }
  return [merge(parts), leaves];
}
