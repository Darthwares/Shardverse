import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { TAU, random } from "./math.js";
export const v = (...xyz) => new T.Vector3(...xyz);
export const color = (c) => new T.Color(c);
export const paint = (c, props) =>
  new T.MeshStandardMaterial({ color: c, ...props });
export const unlit = (c) => new T.MeshBasicMaterial({ color: c });
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
export function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  m.castShadow = m.receiveShadow = true;
  return m;
}
const sphere = new T.SphereGeometry(1, 20, 14);
export function oval(parent, mat, x, y, z, a, b, c, tilt = 0) {
  const m = mesh(parent, sphere, mat, x, y, z);
  m.scale.set(a, b, c);
  m.rotation.x = tilt;
  return m;
}
// Sweep an elliptical profile along a spline, keeping consecutive rings aligned.
export function sweep(nodes, n = 10, detail = 2, ruffle = 0) {
  const curve = new T.CatmullRomCurve3(nodes.map((p) => v(...p.slice(0, 3))));
  const segments = (nodes.length - 1) * detail,
    points = [],
    uv = [],
    ix = [],
    colors = [];
  let axis = v(1, 0, 0);
  if (Math.abs(axis.dot(curve.getTangent(0))) > 0.93) axis = v(0, 0, 1);
  for (let j = 0; j <= segments; j++) {
    const t = j / segments,
      p = curve.getPoint(t),
      dir = curve.getTangent(t);
    const side = dir.clone().cross(axis).normalize();
    axis = side.clone().cross(dir).normalize();
    const i = Math.min(nodes.length - 2, Math.floor(j / detail)),
      f = j / detail - i,
      a = nodes[i],
      b = nodes[i + 1],
      w = a[3] * (1 - f) + b[3] * f,
      h = (a[4] ?? a[3]) * (1 - f) + (b[4] ?? b[3]) * f;
    for (let k = 0; k <= n; k++) {
      const u = k / n,
        angle = TAU * u,
        flute =
          1 +
          ruffle *
            (Math.sin(5 * angle + 2 * t) + 0.44 * Math.cos(9 * angle - t));
      points.push(
        ...p
          .clone()
          .addScaledVector(axis, w * Math.cos(angle) * flute)
          .addScaledVector(side, h * Math.sin(angle) * flute)
          .toArray(),
      );
      uv.push(u, t);
      const shade = 1 + (flute - 1) * 1.4;
      colors.push(shade, shade, shade);
      const q = j * (n + 1) + k;
      if (k < n && j < segments)
        ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1);
    }
  }
  const g = new T.BufferGeometry();
  for (const [name, data, size] of [
    ["position", points, 3],
    ["uv", uv, 2],
    ["color", colors, 3],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(data, size));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
export function tube(parent, mat, nodes, n, detail, ruffle) {
  return mesh(parent, sweep(nodes, n, detail, ruffle), mat);
}
export function batch(scene, geo, mat, items, shadows = true) {
  if (!items.length) return;
  const m = new T.InstancedMesh(geo, mat, items.length),
    temp = new T.Object3D();
  items.forEach(([x, y, z, w, h, d, rot, c, rx = 0, rz = 0], i) => {
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    temp.rotation.set(rx, rot, rz, "YXZ");
    temp.updateMatrix();
    m.setMatrixAt(i, temp.matrix);
    if (c) m.setColorAt(i, color(c));
  });
  m.castShadow = shadows;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}
export const merge = mergeGeometries;
export function texture(size, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d"), size, random(44));
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
let cachedHaze;
export function haze() {
  return (cachedHaze ??= texture(128, (ctx, s) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [p, a] of [
      [0, 1],
      [0.1, 0.7],
      [0.24, 0.35],
      [0.5, 0.11],
      [1, 0],
    ])
      g.addColorStop(p, "rgba(255,255,255," + a + ")");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }));
}
export function glow(parent, c, x, y, z, size, opacity = 1) {
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: haze(),
      color: c,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      opacity,
      fog: false,
    }),
  );
  sprite.position.set(x, y, z);
  sprite.scale.setScalar(size);
  parent.add(sprite);
  return sprite;
}
export function noise() {
  const r = random(987),
    s = 512,
    data = new Uint8Array(s * s * 4);
  for (let step = 128; step >= 1; step /= 2) {
    const l = s / step,
      t = Array.from({ length: l * l }, r);
    for (let y = 0; y < s; y++)
      for (let x = 0; x < s; x++) {
        const a = Math.floor(x / step),
          b = Math.floor(y / step),
          u = x / step - a,
          w = y / step - b;
        const row = (j) =>
          t[a + j * l] * (1 - u) + t[((a + 1) % l) + j * l] * u;
        const n = row(b) * (1 - w) + row((b + 1) % l) * w,
          i = (y * s + x) * 4;
        data[i] += n * (step >= 8 ? 34 : 27);
        data[i + 1] += step <= 8 ? n * 63 : 0;
        data[i + 2] += step >= 32 ? n * 84 : 0;
        data[i + 3] = 255;
      }
  }
  const tex = new T.DataTexture(data, s, s);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}
