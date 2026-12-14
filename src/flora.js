import * as T from "three";
import { random, TAU, height, road, shore } from "./world.js";
import { color, batch, paint, texture, merge, sweep, v } from "./art.js";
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
function sprig(flowers) {
  return texture(256, (c, s, r) => {
    for (let i = 0; i < (flowers ? 12 : 78); i++) {
      const x = 75 + 106 * r(),
        y = 30 + 165 * r(),
        a = (x - 128) * 1.55 + 55 * (r() - 0.5),
        w = r() * 10 + 2;
      const g = c.createLinearGradient(0, 252, 0, y);
      g.addColorStop(0, "#202031");
      g.addColorStop(0.48, "#93ae9f");
      g.addColorStop(1, "#fff");
      c.fillStyle = g;
      c.strokeStyle = g;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, 256);
      c.quadraticCurveTo(x + a * 0.35, y - 5, x + a, y);
      if (!flowers) {
        c.quadraticCurveTo(x + a * 0.3 - w, y + w, x - 3, 256);
        c.fill();
        continue;
      }
      c.stroke();
      for (let k = 0; k < 5; k++) {
        const b = (TAU * k) / 5;
        c.fillStyle = "#ffeaff";
        c.beginPath();
        c.ellipse(x + a + 5 * cos(b), y + 5 * sin(b), 6, 3, b, 0, TAU);
        c.fill();
      }
      c.fillStyle = "#fff";
      c.fillRect(x + a - 3, y - 3, 6, 6);
    }
  });
}
function tree(r) {
  const x = r() * 4 - 2,
    z = r() * 4 - 2;
  const wood = [
    sweep(
      [
        [0, -1.6, 0, 2.8],
        [0, 0.2, 0, 1.97],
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
export function forest(scene, objects, time) {
  const r = random(302),
    map = bark(),
    leaf = leafCloud();
  const wood = paint(0xffffff, {
    map,
    bumpMap: map,
    bumpScale: 1.7,
    vertexColors: true,
  });
  function foliage(map, wind) {
    const mat = paint(0xffffff, { map, side: T.DoubleSide, alphaTest: 0.44 });
    mat.onBeforeCompile = (s) => {
      s.uniforms.time = time;
      s.vertexShader =
        "uniform float time;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
 transformed.x+=${wind} * uv.y*sin(time*1.45+instanceMatrix[3].x*.8+position.z*.74+instanceMatrix[3].z*.4);`,
        );
    };
    mat.customProgramCacheKey = () => String(wind);
    return mat;
  }
  const crowns = foliage(leaf, 0.15),
    grass = foliage(sprig(false), 0.062),
    blooms = foliage(sprig(true), 0.04);
  const tuft = merge(
    [0, PI / 3, (2 * PI) / 3].map((a) =>
      new T.PlaneGeometry(1, 1).translate(0, 0.5, 0).rotateY(a),
    ),
  );
  const stone = new T.DodecahedronGeometry(1, 0),
    rock = paint(0xffffff, { flatShading: true });
  const types = Array.from({ length: 4 }, () => tree(r)),
    frond = fern(r);
  const chunks = [];
  for (let i = -320; i < 320; i += 40)
    for (let j = -320; j < 320; j += 40) {
      const root = new T.Group();
      scene.add(root);
      const lush = new T.Group();
      root.add(lush);
      chunks.push({ root, lush, x: i + 20, z: j + 20 });
      const trees = [],
        stones = [],
        herbs = [],
        flowers = [],
        ferns = [];
      const type = types[Math.floor(r() * 4)];
      if (i === 160 && j === -40) {
        trees.push([
          199,
          height(199, -14) - 0.68,
          -14,
          3.42,
          3.46,
          3.42,
          0.59,
          color(0xd45ee8),
        ]);
        objects.add(199, -14, 6.7);
      }
      for (let k = 0; k < 22; k++) {
        const x = i + r() * 40,
          z = j + r() * 40,
          y = height(x, z),
          d = road(x, z),
          size = 0.58 + r() ** 3 * 1.93;
        if (
          d < 4 + 4.1 * size ||
          y < 0.25 ||
          objects
            .near(x, z)
            .some((o) => Math.hypot(x - o.x, z - o.z) < o.r + size * 1.65)
        )
          continue;
        if (x > 133 && x < 188 && z < 6 && z > -60) continue;
        objects.add(x, z, 1.48 * size + 0.65);
        const tint = color(
          [0xb366ef, 0x8049ce, 0x5f67cf, 0xe479e8, 0x914ee3, 0x36bfac][
            Math.floor(r() * 6)
          ],
        );
        if (z > 100) tint.lerp(color(0x29eac3), 0.65);
        if (x < -120) tint.lerp(color(0xff66aa), 0.53);
        trees.push([
          x,
          y - 0.22,
          z,
          size,
          size * (1.03 + 0.49 * r()),
          size,
          r() * TAU,
          tint,
        ]);
      }
      batch(
        root,
        type[0],
        wood,
        trees.map((item) => item.slice(0, 7)),
      );
      batch(root, type[1], crowns, trees, false);
      for (let k = 0; k < 48; k++) {
        const x = i + r() * 40,
          z = j + r() * 40,
          y = height(x, z),
          size = 0.23 + 2.3 * r() ** 4,
          d = road(x, z);
        if (y < -1 || d < 3.8 + size) continue;
        if (size > 0.53) objects.add(x, z, size + 0.42);
        stones.push([
          x,
          y - 0.19,
          z,
          size,
          size * (0.5 + 0.6 * r()),
          size * 0.91,
          r() * TAU,
          color(r() < 0.4 ? 0x346059 : 0x595275).multiplyScalar(r() + 0.45),
          r(),
          r(),
        ]);
      }
      batch(root, stone, rock, stones);
      for (let k = 0; k < 2160; k++) {
        const x = i + r() * 40,
          z = j + r() * 40,
          d = road(x, z);
        if (d < 2.7 + r() * 1.15) continue;
        const y = height(x, z);
        if (y < 0) continue;
        const size = 0.29 + r() * 0.73,
          tint = color(r() < 0.62 ? 0x36b987 : 0x299b94).multiplyScalar(
            0.64 + r() * 1.06 + 0.26 * sin(x),
          );
        herbs.push([
          x,
          y - 0.1,
          z,
          size * 2.25,
          size,
          size * 2.25,
          r() * TAU,
          tint,
        ]);
        if (k < 25)
          ferns.push([x, y, z, size, size, size, r() * TAU, color(0x46d893)]);
        if (k < 205 && sin(x * 0.55) + cos(z * 0.8) > 0.22) {
          flowers.push([
            x,
            y,
            z,
            size,
            size * 1.22,
            size,
            r() * TAU,
            color(r() < 0.38 ? 0xff78d9 : 0x9870ff).multiplyScalar(2.9),
          ]);
        }
      }
      batch(lush, tuft, grass, herbs, false);
      batch(lush, tuft, blooms, flowers, false);
      batch(lush, frond, rock, ferns, false);
    }
  return (x, z) => {
    for (const c of chunks) {
      const d = Math.hypot(c.x - x, c.z - z);
      c.root.visible = d < 145;
      c.lush.visible = d < 64;
    }
  };
}
