import * as T from "three";
import {
  mesh,
  oval,
  tube,
  group,
  paint,
  unlit,
  glow,
  haze,
  texture,
} from "./art.js";
import { TAU } from "./world.js";
export function stag(scene) {
  const root = group(scene),
    body = group(root, 0, 1.32, 0),
    head = group(body, 0, 0.75, -1.05);
  const fur = paint(0xe3efff),
    dark = paint(0x29203d),
    leather = paint(0x512846),
    gilt = paint(0xf2a956, { metalness: 0.24, roughness: 0.36 }),
    cloak = paint(0x153c60),
    light = unlit(0xa8ffff),
    tip = paint(0xffdfab, { emissive: 0xf59451, emissiveIntensity: 0.35 });
  const shadow = mesh(
    root,
    new T.PlaneGeometry(2.3, 3.8).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      map: haze,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      color: 0x08091d,
    }),
    0,
    0.06,
    0,
  );
  shadow.castShadow = false;
  tube(
    body,
    fur,
    [
      [0, 0.03, 1.07, 0.04],
      [0, 0.015, 0.86, 0.32, 0.36],
      [0, -0.03, 0.49, 0.39, 0.43],
      [0, -0.04, 0.07, 0.36, 0.41],
      [0, -0.04, -0.45, 0.42, 0.49],
      [0, 0.03, -0.74, 0.32, 0.38],
      [0, 0.06, -0.89, 0.01],
    ],
    24,
    4,
  );
  tube(
    body,
    fur,
    [
      [0, -0.08, -0.45, 0.39],
      [0, 0.26, -0.74, 0.32],
      [0, 0.63, -0.94, 0.21],
      [0, 0.89, -1.13, 0.18],
    ],
    20,
    4,
  );
  tube(
    head,
    fur,
    [
      [0, 0.08, 0.05, 0.11],
      [0, 0.09, -0.12, 0.206, 0.215],
      [0, 0.018, -0.29, 0.145],
      [0, -0.097, -0.53, 0.111],
      [0, -0.1, -0.58, 0.06],
    ],
    20,
    4,
  );
  oval(head, dark, 0, -0.09, -0.56, 0.102, 0.074, 0.085);
  tube(
    body,
    gilt,
    [
      [0, 0.47, -0.85, 0.269],
      [0, 0.53, -0.888, 0.26],
    ],
    22,
  );
  const tail = group(body, 0, 0.21, 0.87);
  tube(
    tail,
    fur,
    [
      [0, 0, 0, 0.06],
      [0, -0.135, 0.19, 0.112],
      [0, -0.32, 0.25, 0.101],
      [0, -0.51, 0.23, 0.005],
    ],
    16,
  );
  const legs = [];
  for (const side of [-1, 1]) {
    oval(head, dark, side * 0.165, 0.101, -0.226, 0.045, 0.052, 0.047);
    oval(head, light, side * 0.19, 0.11, -0.241, 0.023, 0.025, 0.026);
    tube(head, fur, [
      [side * 0.12, 0.154, 0, 0.053],
      [side * 0.31, 0.24, 0.05, 0.086, 0.058],
      [side * 0.48, 0.33, 0.13, 0.004],
    ]);
    const branch = (pts, m = tip) =>
      tube(
        head,
        m,
        pts.map(([x, y, z, w]) => [x * side, y, z, w]),
        9,
        4,
      );
    branch([
      [0.1, 0.23, -0.12, 0.071],
      [0.32, 0.46, -0.01, 0.064],
      [0.65, 0.55, 0.15, 0.055],
      [0.93, 0.82, 0.2, 0.044],
      [1.03, 1.1, 0.11, 0.027],
      [1.01, 1.41, -0.08, 0.001],
    ]);
    branch([
      [0.34, 0.46, 0.01, 0.046],
      [0.46, 0.66, -0.24, 0.031],
      [0.43, 0.91, -0.39, 0.001],
    ]);
    branch([
      [0.62, 0.55, 0.15, 0.045],
      [0.71, 0.82, 0.05, 0.029],
      [0.69, 1.06, -0.12, 0.003],
    ]);
    branch([
      [0.87, 0.76, 0.18, 0.035],
      [1.18, 0.9, 0.09, 0.026],
      [1.36, 1.16, -0.08, 0.002],
    ]);
    branch([
      [1.02, 1.12, 0.08, 0.023],
      [1.18, 1.31, 0.045, 0.001],
    ]);
    for (const [x, y, z] of [
      [1.01, 1.4, -0.08],
      [1.36, 1.15, -0.08],
      [0.69, 1.05, -0.12],
    ]) {
      oval(head, light, side * x, y, z, 0.022, 0.038, 0.022);
      glow(head, 0x63fcff, side * x, y, z, 0.42, 0.75);
    }
    for (const hind of [false, true]) {
      const leg = group(body, side * 0.243, 0.01, hind ? 0.655 : -0.522);
      const knee = group(leg, 0, -0.58, hind ? -0.105 : 0.032);
      const ankle = group(knee, 0, -0.37, hind ? 0.23 : -0.058);
      legs.push({ leg, knee, ankle, hind, side });
      tube(
        leg,
        fur,
        [
          [0, 0.3, 0, 0.025],
          [0, 0.09, 0, 0.155, 0.245],
          [0, -0.25, hind ? -0.07 : 0, 0.164, hind ? 0.237 : 0.158],
          [0, -0.58, knee.position.z, 0.078],
        ],
        16,
        4,
      );
      tube(
        knee,
        fur,
        [
          [0, 0.054, 0, 0.08],
          [0, -0.09, 0, 0.09],
          [0, -0.37, ankle.position.z, 0.062],
        ],
        14,
        3,
      );
      tube(
        ankle,
        fur,
        [
          [0, 0.055, 0, 0.063],
          [0, -0.18, 0, 0.05],
          [0, -0.29, -0.043, 0.062],
        ],
        12,
      );
      tube(ankle, gilt, [
        [0, -0.11, 0, 0.059],
        [0, -0.155, 0, 0.06],
      ]);
      tube(
        ankle,
        dark,
        [
          [0, -0.24, -0.025, 0.063],
          [0, -0.34, -0.065, 0.082, 0.103],
          [0, -0.377, -0.08, 0.068, 0.084],
        ],
        12,
      );
    }
    tube(body, leather, [
      [side * 0.28, 0.29, 0.34, 0.076],
      [side * 0.41, 0.12, 0.32, 0.071],
      [side * 0.416, -0.19, 0.32, 0.064],
      [side * 0.32, -0.35, 0.31, 0.024],
    ]);
    oval(body, gilt, side * 0.415, 0.083, 0.38, 0.042, 0.076, 0.075);
  }
  oval(body, leather, 0, 0.33, 0.035, 0.423, 0.14, 0.55);
  const rider = group(body, 0, 0.42, 0.01);
  tube(
    rider,
    cloak,
    [
      [0, 0, 0, 0.251, 0.18],
      [0, 0.25, 0, 0.17, 0.139],
      [0, 0.59, 0, 0.269, 0.161],
      [0, 0.68, 0, 0.115],
    ],
    20,
    3,
  );
  for (const side of [-1, 1]) {
    const x = side * 0.405;
    tube(rider, leather, [
      [side * 0.09, 0.04, 0, 0.15],
      [x, -0.14, -0.27, 0.127],
      [x, -0.32, -0.22, 0.089],
    ]);
    tube(rider, dark, [
      [x, -0.2, -0.221, 0.11],
      [x * 1.1, -0.48, -0.12, 0.085],
      [x * 1.1, -0.582, -0.117, 0.062],
    ]);
    oval(rider, dark, x * 1.1, -0.58, -0.2, 0.094, 0.089, 0.181);
    tube(rider, cloak, [
      [side * 0.18, 0.576, 0, 0.122],
      [side * 0.313, 0.341, -0.09, 0.097],
      [side * 0.21, 0.26, -0.45, 0.065],
    ]);
    oval(rider, gilt, side * 0.26, 0.548, 0, 0.151, 0.111, 0.174);
    oval(rider, leather, side * 0.21, 0.26, -0.461, 0.072, 0.085, 0.088);
    tube(rider, leather, [
      [side * 0.21, 0.26, -0.46, 0.014],
      [side * 0.314, 0.1, -0.78, 0.014],
      [side * 0.156, 0.31, -1.36, 0.014],
    ]);
  }
  oval(rider, dark, 0, 0.808, -0.075, 0.162, 0.206, 0.162);
  tube(
    rider,
    cloak,
    [
      [0, 0.61, 0, 0.176],
      [0, 0.747, 0, 0.199],
      [0, 0.92, -0.01, 0.182],
      [0, 1.041, 0.005, 0.091],
      [0, 1.058, 0.127, 0.007],
    ],
    24,
    3,
    0.036,
  );
  oval(rider, gilt, 0, 0.663, 0, 0.244, 0.063, 0.207);
  const embroidery = texture(512, (c, s) => {
    c.fillStyle = "#0d4267";
    c.fillRect(0, 0, s, s);
    c.strokeStyle = "#ffcf71";
    c.lineWidth = 8;
    for (const w of [14, 32]) c.strokeRect(w, w, 512 - 2 * w, 512 - 2 * w);
    c.translate(256, 222);
    c.scale(1.38, 1);
    c.beginPath();
    c.arc(0, 0, 86, 0, TAU);
    c.fillStyle = "#ffe198";
    c.fill();
    c.beginPath();
    c.arc(28, -17, 78, 0, TAU);
    c.fillStyle = "#0d4267";
    c.fill();
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(0, -185);
      c.lineTo(-15, -115);
      c.lineTo(0, -95);
      c.lineTo(15, -115);
      c.closePath();
      c.fillStyle = "#ffdf92";
      c.fill();
      c.rotate(TAU / 4);
    }
    c.fillStyle = "#a1ffff";
    c.beginPath();
    c.moveTo(26, -55);
    c.lineTo(39, -18);
    c.lineTo(66, -8);
    c.lineTo(39, 0);
    c.lineTo(26, 43);
    c.lineTo(13, 0);
    c.lineTo(-13, -8);
    c.lineTo(13, -18);
    c.fill();
  });
  const cape = mesh(
    rider,
    new T.PlaneGeometry(1, 1, 24, 30),
    paint(0xffffff, { map: embroidery, side: T.DoubleSide }),
  );
  const pos = cape.geometry.attributes.position,
    uv = cape.geometry.attributes.uv;
  cape.frustumCulled = false;
  return {
    root,
    update(t, phase, f, turn) {
      body.position.y =
        1.32 + 0.013 * Math.sin(t * 2) + 0.091 * f * Math.sin(phase);
      body.rotation.x = 0.072 * f * Math.cos(phase);
      body.rotation.z = turn * f * 0.094;
      head.rotation.x = 0.045 * Math.sin(t * 1.4) - 0.11 * f * Math.sin(phase);
      tail.rotation.z = 0.2 * Math.sin(4 * t);
      tail.rotation.x = -f * 0.58;
      rider.rotation.x = -0.04 - 0.25 * f - 0.084 * f * Math.cos(phase);
      for (const { leg, knee, ankle, hind, side } of legs) {
        const a = phase + (hind ? Math.PI : 0) + side * 0.64;
        leg.rotation.x = 0.68 * f * Math.cos(a);
        knee.rotation.x =
          (hind ? -1 : 1) * f * (0.26 + 0.61 * Math.max(0, Math.sin(a)));
        ankle.rotation.x = f * (hind ? 0.61 : 0.29) * Math.sin(a + 0.6);
      }
      for (let i = 0; i < pos.count; i++) {
        const u = uv.getX(i) - 0.5,
          h = 1 - uv.getY(i),
          fold = Math.cos(u * 22 + h * 2 + t * 2) * 0.035;
        pos.setXYZ(
          i,
          u * (0.56 + h * 0.35) + 0.04 * h * Math.sin(t * 3),
          0.663 - h * (0.94 - 0.43 * f) + u * u * h * 0.6 + fold * h,
          0.14 +
            0.64 * h +
            0.4 * h * h +
            fold +
            0.34 * f * h +
            0.049 * h * Math.sin(t * 5 - h * 8),
        );
      }
      pos.needsUpdate = true;
      cape.geometry.computeVertexNormals();
    },
  };
}
