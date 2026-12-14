import { air as breeze } from "./field.js";
import { interior } from "./world.js";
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
import { TAU, smooth, clamp, METRES } from "./world.js";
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
  const legs = [],
    ears = [],
    arms = [];
  for (const side of [-1, 1]) {
    oval(head, dark, side * 0.165, 0.101, -0.226, 0.045, 0.052, 0.047);
    oval(head, light, side * 0.19, 0.11, -0.241, 0.023, 0.025, 0.026);
    ears.push(
      tube(head, fur, [
        [side * 0.12, 0.154, 0, 0.053],
        [side * 0.31, 0.24, 0.05, 0.086, 0.058],
        [side * 0.48, 0.33, 0.13, 0.004],
      ]),
    );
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
  const seated = [],
    boots = [];
  const walker = group(root, 0, 0.94, 0);
  for (const side of [-1, 1]) {
    const hip = group(walker, side * 0.138, 0, 0),
      knee = group(hip, 0, -0.44, -0.02);
    boots.push({ hip, knee, side });
    tube(hip, leather, [
      [0, 0.05, 0, 0.11],
      [0, -0.17, 0, 0.139],
      [0, -0.44, -0.02, 0.094],
    ]);
    oval(knee, gilt, 0, 0, -0.047, 0.114, 0.112, 0.087);
    tube(knee, dark, [
      [0, 0.042, 0, 0.09],
      [0, -0.135, 0.031, 0.118],
      [0, -0.391, 0.021, 0.078],
    ]);
    tube(knee, gilt, [
      [0, -0.098, 0.02, 0.124],
      [0, -0.136, 0.02, 0.125],
    ]);
    oval(knee, dark, 0, -0.422, -0.051, 0.103, 0.08, 0.199);
  }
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
    seated.push(...rider.children.slice(-3));
    const arm = group(rider, side * 0.21, 0.55, 0);
    arms.push(arm);
    tube(arm, cloak, [
      [0, 0.026, 0, 0.122],
      [side * 0.103, -0.209, -0.09, 0.097],
      [0, -0.29, -0.45, 0.065],
    ]);
    oval(arm, leather, 0, -0.29, -0.461, 0.072, 0.085, 0.088);
    for (let i = 0; i < 3; i++) {
      const w = 0.231 - i * 0.034;
      oval(
        arm,
        gilt,
        0.102 * side,
        i * 0.065 - 0.05,
        0.005,
        w,
        0.091,
        w * 1.07,
      );
      oval(
        arm,
        cloak,
        0.102 * side,
        i * 0.065 - 0.026,
        0.005,
        w * 0.96,
        0.092,
        w * 1.02,
      );
    }
    tube(arm, gilt, [
      [0.12 * side, 0.078, 0.01, 0.081],
      [0.24 * side, 0.17, 0.09, 0.053],
      [0.31 * side, 0.289, 0.177, 0.002],
    ]);
    mesh(
      arm,
      new T.OctahedronGeometry(0.067),
      light,
      0.14 * side,
      0.051,
      0.195,
    ).scale.y = 1.56;
    // Saddle panniers and double gold clasps.
    oval(body, leather, side * 0.409, 0.012, 0.53, 0.12, 0.22, 0.225);
    for (const f of [0.42, 0.64])
      oval(body, gilt, side * 0.413, 0.003, f, 0.125, 0.202, 0.023);
    oval(body, cloak, side * 0.403, 0.108, 0.55, 0.14, 0.14, 0.242);
    oval(body, gilt, side * 0.522, 0.074, 0.55, 0.034, 0.06, 0.045);
    tube(rider, leather, [
      [side * 0.21, 0.26, -0.46, 0.014],
      [side * 0.314, 0.1, -0.78, 0.014],
      [side * 0.156, 0.31, -1.36, 0.014],
    ]);
    seated.push(rider.children.at(-1));
  }
  const hood = group(rider, 0, 0.64, 0),
    face = group(hood, 0, -0.64, 0);
  oval(face, dark, 0, 0.808, -0.075, 0.162, 0.206, 0.162);
  for (const s of [-1, 1])
    oval(face, light, 0.063 * s, 0.847, -0.224, 0.034, 0.011, 0.018);
  tube(
    face,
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
  let idle = 0,
    impact = 1;
  return {
    root,
    rider,
    update(t, phase, f, turn, lift, landed, dt, mounted, strafe) {
      if (mounted !== body.visible) {
        (mounted ? body : walker).add(rider);
        for (const part of seated) part.visible = mounted;
      }
      body.visible = mounted;
      walker.visible = !mounted;
      const air = smooth(0, 0.42, lift),
        gallop = smooth(0.67, 0.95, f);
      idle = f > 0.055 || turn || lift ? 0 : idle + dt;
      impact = landed ? 0 : impact + dt;
      const compress = 0.145 * Math.sin(Math.min(1, impact / 0.26) * Math.PI);
      const a = idle % 23;
      const gesture = (start, duration) =>
        smooth(start, start + 0.95, a) *
        smooth(start + duration, start + duration - 0.95, a);
      const look = gesture(1, 4) - gesture(6, 4.4) + gesture(15, 5.5) * 0.76,
        pat = gesture(10.5, 4.2);
      hood.rotation.y = look * 1.04 + 0.093 * Math.sin(t * 1.23);
      hood.rotation.x = 0.086 * Math.sin(t * 1.37) - pat * 0.43 + 0.19 * f;
      rider.rotation.y = look * 0.24;
      arms[0].rotation.x = pat * (0.69 + 0.17 * Math.sin(5.3 * t));
      arms[0].rotation.y = -0.28 * pat;
      arms[1].rotation.z = -0.15 * gesture(16, 3);
      ears.forEach((ear, i) => {
        ear.rotation.x =
          0.36 *
          Math.sin(19 * t) *
          Math.pow(Math.max(0, Math.sin(1.68 * t + i * 0.71)), 12);
      });
      head.rotation.y = 0.16 * Math.sin(t * 0.71) * (1 - f) + look * 0.22;
      shadow.visible = !!interior(root.position.x, root.position.z);
      shadow.position.y = 0.065 - lift * METRES;
      shadow.material.opacity = 0.91 - air * 0.66;

      body.position.y =
        1.288 +
        0.013 * Math.sin(t * 2) +
        f *
          (1 - air) *
          (0.056 * gallop * Math.cos(phase + 0.12) +
            0.042 * (1 - gallop) * Math.cos(2 * phase)) -
        compress;
      body.rotation.x = 0.087 * f * Math.sin(phase) * (1 - air);
      body.rotation.z = turn * f * 0.094;
      head.rotation.x =
        0.068 * Math.sin(t * 1.4) - 0.14 * f * Math.sin(phase) - 0.38 * pat;
      tail.rotation.z =
        0.18 * Math.sin(4 * t) + 0.62 * gesture(3, 2.7) * Math.sin(t * 6);
      tail.rotation.x = -f * 0.58;
      rider.rotation.x =
        -0.04 -
        0.26 * f -
        0.072 * f * Math.cos(phase) -
        pat * 0.49 -
        air * 0.29 -
        compress;
      rider.position.y =
        0.42 +
        0.026 * f * Math.sin(phase - 0.6) +
        0.054 * air +
        0.014 * Math.sin(2 * t);
      for (const { leg, knee, ankle, hind, side } of legs) {
        // The hoof travels back at ground speed in stance, then swings forward.
        const offset = (hind ? 0.5 : 0) + (side > 0 ? 0.5 - 0.34 * gallop : 0);
        const stride = (phase / TAU + offset) % 1,
          stance = 0.32 - 0.111 * gallop;
        const swing = clamp((stride - stance) / (1 - stance), 0, 1);
        const push =
          stride < stance
            ? stride / stance
            : 0.5 + 0.5 * Math.cos(Math.PI * swing);
        const reach = f * (push - 0.5) * (1.48 - 0.146 * gallop);
        const fold = f * Math.sin(Math.PI * swing) ** 2 * (hind ? 0.52 : 0.62);
        const hoofY =
          body.position.y +
          0.01 +
          leg.position.x * body.rotation.z -
          leg.position.z * body.rotation.x -
          fold;
        const hoofZ = reach + (hind ? 0.05 : -0.12);
        // Solve the two upper links in the sagittal plane with a rolling fetlock.
        const foot = -0.19 + fold * (hind ? -1.1 : 1.47) - 0.33 * reach;
        const down = hoofY - 0.385 * Math.cos(foot),
          back = hoofZ - 0.385 * Math.sin(foot);
        const l1 = knee.position.length(),
          l2 = ankle.position.length();
        const d = clamp(
          Math.hypot(down, back),
          Math.abs(l1 - l2) + 0.001,
          l1 + l2 - 0.001,
        );
        const bend = Math.acos(
          clamp((d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1),
        );
        const thigh =
          Math.atan2(back, down) -
          Math.atan2(l2 * Math.sin(bend), l1 + l2 * Math.cos(bend));
        const hip = Math.atan2(knee.position.z, 0.58) - thigh - body.rotation.x;
        const shin =
          Math.atan2(ankle.position.z, 0.37) - thigh - bend - body.rotation.x;
        leg.rotation.x = hip * (1 - air) + air * (hind ? -0.47 : 0.94);
        knee.rotation.x =
          (shin - hip) * (1 - air) + air * (hind ? -0.53 : -1.55);
        ankle.rotation.x =
          (-0.21 - foot - shin - body.rotation.x) * (1 - air) +
          air * (hind ? 1.23 : -0.86);
      }
      rider.rotation.y -= strafe * 0.55;
      hood.rotation.y -= strafe * 0.31;
      if (!mounted) {
        walker.position.y = 0.926 + f * 0.094 * Math.sin(phase) ** 2 - compress;
        rider.position.y = 0.01;
        rider.rotation.x = -0.143 * f - 0.14 * air;
        rider.rotation.z = 0.039 * f * Math.sin(phase);
        for (const { hip, knee, side } of boots) {
          hip.rotation.x =
            (0.19 + 0.75 * side * Math.cos(phase)) * f * (1 - air) +
            air * (side > 0 ? 1.03 : 0.21);
          knee.rotation.x =
            -0.09 -
            f *
              (0.37 + 0.94 * Math.max(0, side * Math.sin(phase))) *
              (1 - air) -
            air * 0.62;
        }
        arms.forEach((arm, i) => {
          arm.rotation.x =
            -0.86 +
            f * (i ? -0.68 : 0.68) * Math.cos(phase) +
            0.6 * air +
            0.22 * pat;
          arm.rotation.z = (i ? 1 : -1) * (0.18 + air * 0.74);
        });
      } else {
        arms[0].rotation.z = 0;
        arms[1].rotation.x = 0;
        rider.rotation.z = 0;
      }
      for (let i = 0; i < pos.count; i++) {
        const u = uv.getX(i) - 0.5,
          h = 1 - uv.getY(i),
          fold = Math.cos(u * 22 + h * 2 + t * 2) * 0.035;
        pos.setXYZ(
          i,
          u * (0.56 + h * 0.35) +
            0.04 * h * Math.sin(t * 3) +
            0.059 *
              h *
              h *
              (breeze.value.x * Math.cos(root.rotation.y) -
                breeze.value.y * Math.sin(root.rotation.y)),
          0.663 - h * (1.11 - 0.32 * f) + u * u * h * 0.6 + fold * h,
          0.14 +
            (mounted ? 0.64 : 0.21) * h +
            (mounted ? 0.4 : 0.07) * h * h +
            fold +
            0.57 * f * h +
            0.049 * h * Math.sin(t * 5 - h * 8),
        );
      }
      pos.needsUpdate = true;
      cape.geometry.computeVertexNormals();
    },
  };
}
