import * as T from "three";
import {
  mesh,
  oval,
  tube,
  group,
  paint,
  unlit,
  glow,
  texture,
} from "../art.js";
import { TAU, smooth, clamp } from "../math.js";
import { armature, solveLeg } from "./rig.js";

export function moonstag(
  _context,
  { coat = 0xe3efff, antlers = 0xffdfab } = {},
) {
  const { joint, skin, root, bind } = armature("Moonstag");
  const body = joint(root, "Chest", 0, 1.32, 0);
  const neck = joint(body, "Neck", 0, 0.31, -0.76);
  const head = joint(neck, "Skull", 0, 0.44, -0.29);
  const saddle = joint(body, "Saddle", 0, 0.42, 0.01);
  const fur = paint(coat),
    dark = paint(0x29203d),
    leather = paint(0x512846),
    gilt = paint(0xf2a956, { metalness: 0.24, roughness: 0.36 }),
    cloak = paint(0x153c60),
    light = unlit(0xa8ffff),
    tip = paint(antlers, { emissive: 0xf59451, emissiveIntensity: 0.35 });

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
  skin(
    fur,
    [body, neck, head],
    [
      [0, -0.08, -0.45, 0.39],
      [0, 0.26, -0.74, 0.32],
      [0, 0.63, -0.94, 0.21],
      [0, 0.89, -1.13, 0.18],
    ],
    "y",
    0.16,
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
    neck,
    gilt,
    [
      [0, 0.16, -0.09, 0.269],
      [0, 0.22, -0.128, 0.26],
    ],
    22,
  );

  const tail = joint(body, "Tail", 0, 0.21, 0.87);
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
    ears = [];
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
    tube(head, leather, [
      [side * 0.065, 0.212, -0.025, 0.018],
      [side * 0.173, 0.112, -0.092, 0.024],
      [side * 0.153, -0.021, -0.28, 0.021],
      [side * 0.119, -0.089, -0.435, 0.016],
    ]);
    oval(head, gilt, side * 0.123, -0.077, -0.422, 0.021, 0.043, 0.044);
    for (const hind of [false, true]) {
      oval(
        body,
        fur,
        side * (hind ? 0.22 : 0.23),
        0.006,
        hind ? 0.579 : -0.48,
        hind ? 0.205 : 0.187,
        hind ? 0.363 : 0.394,
        hind ? 0.288 : 0.238,
      );
      const label = (hind ? "Hind" : "Fore") + (side > 0 ? "R" : "L");
      const leg = joint(
        body,
        label + "Upper",
        side * 0.243,
        0.01,
        hind ? 0.655 : -0.522,
      );
      const knee = joint(leg, label + "Knee", 0, -0.58, hind ? -0.105 : 0.032);
      const ankle = joint(
        knee,
        label + "Fetlock",
        0,
        -0.37,
        hind ? 0.23 : -0.058,
      );
      const hoof = joint(ankle, label + "Hoof", 0, -0.31, -0.058);
      legs.push({ leg, knee, ankle, hoof, hind, side });
      skin(
        fur,
        [leg, knee, ankle],
        [
          [0, 0.306, 0, 0.018],
          [0, 0.09, 0, 0.167, 0.244],
          [0, -0.22, hind ? -0.07 : 0, 0.164, hind ? 0.228 : 0.154],
          [0, -0.48, knee.position.z, 0.094],
          [0, -0.58, knee.position.z, 0.089],
          [0, -0.68, knee.position.z + ankle.position.z * 0.29, 0.074],
          [0, -0.87, knee.position.z + ankle.position.z * 0.83, 0.055],
          [0, -0.946, knee.position.z + ankle.position.z, 0.069],
          [0, -1.09, knee.position.z + ankle.position.z, 0.047],
          [0, -1.24, knee.position.z + ankle.position.z - 0.041, 0.062],
        ],
        "y",
        0.113,
      );
      tube(ankle, gilt, [
        [0, -0.11, 0, 0.059],
        [0, -0.155, 0, 0.06],
      ]);
      tube(
        hoof,
        dark,
        [
          [0, 0.07, 0.033, 0.064],
          [0, -0.03, -0.007, 0.082, 0.103],
          [0, -0.067, -0.022, 0.068, 0.084],
        ],
        12,
      );
    }
    // Saddle panniers and double gold clasps.
    oval(body, leather, side * 0.409, 0.012, 0.53, 0.12, 0.22, 0.225);
    for (const f of [0.42, 0.64])
      oval(body, gilt, side * 0.413, 0.003, f, 0.125, 0.202, 0.023);
    oval(body, cloak, side * 0.403, 0.108, 0.55, 0.14, 0.14, 0.242);
    oval(body, gilt, side * 0.522, 0.074, 0.55, 0.034, 0.06, 0.045);

    tube(body, leather, [
      [side * 0.28, 0.29, 0.34, 0.076],
      [side * 0.41, 0.12, 0.32, 0.071],
      [side * 0.416, -0.19, 0.32, 0.064],
      [side * 0.32, -0.35, 0.31, 0.024],
    ]);
    oval(body, gilt, side * 0.415, 0.083, 0.38, 0.042, 0.076, 0.075);
  }
  oval(body, leather, 0, 0.33, 0.035, 0.423, 0.14, 0.55);

  return {
    ...bind(),
    saddle,
    update(state) {
      const {
        t,
        phase,
        f,
        turn,
        air,
        gallop,
        look,
        pat,
        compress,
        gesture,
        groundOffset,
      } = state;
      ears.forEach((ear, i) => {
        ear.rotation.x =
          0.36 *
          Math.sin(19 * t) *
          Math.pow(Math.max(0, Math.sin(1.68 * t + i * 0.71)), 12);
      });
      head.rotation.y = 0.16 * Math.sin(t * 0.71) * (1 - f) + look * 0.22;

      neck.rotation.y = head.rotation.y * 0.48;
      neck.rotation.x = -0.12 * pat + 0.046 * Math.sin(phase) * f;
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

      for (const { leg, knee, ankle, hoof, hind, side } of legs) {
        // The hoof travels back at ground speed in stance, then swings forward.
        const offset = (hind ? 0.5 : 0) + (side > 0 ? 0.5 - 0.34 * gallop : 0);
        const stride = ((((phase / TAU) * state.reverse + offset) % 1) + 1) % 1,
          stance = 0.32 - 0.111 * gallop;
        const swing = clamp((stride - stance) / (1 - stance), 0, 1);
        const push =
          stride < stance
            ? stride / stance
            : 0.5 + 0.5 * Math.cos(Math.PI * swing);
        const reach = f * (push - 0.5) * (1.48 - 0.146 * gallop);
        const fold = f * Math.sin(Math.PI * swing) ** 2 * (hind ? 0.52 : 0.62);
        const contact = groundOffset(leg.position.x, leg.position.z + reach);
        const hoofY =
          body.position.y +
          0.01 +
          leg.position.x * body.rotation.z -
          leg.position.z * body.rotation.x -
          fold -
          contact * (1 - air);
        const hoofZ = reach + (hind ? 0.05 : -0.12);
        // Solve the two upper links in the sagittal plane with a rolling fetlock.
        const foot = -0.19 + fold * (hind ? -1.1 : 1.47) - 0.33 * reach;
        const down = hoofY - 0.385 * Math.cos(foot),
          back = hoofZ - 0.385 * Math.sin(foot);

        const { upper, lower } = solveLeg(
          knee,
          ankle,
          down,
          back,
          hind ? 1 : -1,
        );
        leg.rotation.x =
          (upper - body.rotation.x) * (1 - air) + air * (hind ? -0.47 : 0.94);
        knee.rotation.x = lower * (1 - air) + air * (hind ? 0.53 : -1.55);
        ankle.rotation.x =
          (-0.21 - foot - upper - lower) * (1 - air) +
          air * (hind ? 1.23 : -0.86);
        hoof.rotation.x = -fold * 0.36;
      }
    },
  };
}
