import * as T from "three";
import { color, mesh } from "./art.js";
import { random, TAU, smooth } from "./world.js";

// Fixed world coordinates give the nearer ridges parallax against the snowy skyline.
export function horizon(scene) {
  const { sin, cos, abs } = Math,
    r = random(5081);
  const snowy = color(0xfff4ff),
    rock = color(0x5e5b96),
    low = color(0x31355d);
  const cols = 972,
    rows = 84;
  const g = new T.PlaneGeometry(1, 1, cols, rows),
    pos = g.attributes.position,
    colors = [];
  for (let i = 0; i <= cols; i++) {
    const a = ((i % cols) * TAU) / cols;
    const peaks =
      109 +
      46 * sin(7 * a) +
      26 * sin(13 * a + 2) +
      29 * cos(21 * a + 5) +
      76 * (1 - abs(sin(15 * a + 0.9 * sin(6 * a)))) ** 3;
    for (let j = 0; j <= rows; j++) {
      const t = j / rows,
        rad = 281 + 489 * t + 20 * sin(10 * a + t * 5) + 14 * sin(23 * a);
      const q = a + 0.037 * sin(10 * t + 3 * a);
      const fold =
        sin(q * 56 + 4 * sin(17 * a)) * 13 +
        sin(93 * q - 11 * t) * 6 +
        cos(171 * q + 18 * t) * 5;
      const ridge = 1 - abs(t - 0.65) * 2.96;
      const rough = fold + 7 * sin(t * 68 + q * 18) + r() * 6;
      const near =
        (55 + 24 * sin(12 * a) + rough) * Math.max(0, 1 - abs(t - 0.23) * 5);
      const far =
        (169 + 46 * cos(9 * a) + 27 * sin(a * 24) + fold) *
        Math.max(0, 1 - abs(t - 0.925) * 6.4);
      const y = Math.max(near, peaks * ridge + rough, far) - 18;
      pos.setXYZ(j * (cols + 1) + i, rad * cos(a), y, rad * sin(a));
      const tint = low
        .clone()
        .lerp(rock, smooth(0, 94, y))
        .lerp(snowy, smooth(89, 112, y + fold + 15 * sin(q * 36)));
      colors[j * (cols + 1) + i] = tint
        .multiplyScalar(0.8 + r() * 0.23)
        .toArray();
    }
  }
  g.setAttribute("color", new T.Float32BufferAttribute(colors.flat(), 3));
  g.computeVertexNormals();
  const material = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    flatShading: true,
    fog: false,
  });
  const air = { value: scene.fog.color },
    storm = { value: 0 };
  material.onBeforeCompile = (s) => {
    s.uniforms.air = air;
    s.uniforms.storm = storm;
    s.fragmentShader =
      "uniform vec3 air;uniform float storm;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
 float veil=clamp(.11+length(vViewPosition)*.00058+storm*.044, .22, .71);
 outgoingLight=mix(outgoingLight,air,veil);
 #include <opaque_fragment>`,
      );
  };
  mesh(scene, g, material).castShadow = false;
  return storm;
}
