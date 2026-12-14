import { regalia } from "./regalia.js";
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

import { air as breeze } from "../field.js";
export function wayfarer(_context, { tunic = 0x153c60, trim = 0xf2a956 } = {}) {
  const { joint, skin, root, bind } = armature("Wayfarer");
  const hips = joint(root, "Hips"),
    rider = joint(hips, "Spine", 0, 0.24, 0);
  const chest = joint(rider, "Chest", 0, 0.27, 0);
  const hood = joint(chest, "Head", 0, 0.13, 0);
  const dark = paint(0x29203d),
    leather = paint(0x512846),
    gilt = paint(trim, { metalness: 0.24, roughness: 0.36 }),
    cloak = paint(tunic),
    light = unlit(0xa8ffff);
  const boots = [],
    arms = [],
    reins = [];
  skin(
    cloak,
    [hips, rider, chest],
    [
      [0, 0, 0, 0.216, 0.17],
      [0, 0.18, 0, 0.168, 0.135],
      [0, 0.37, 0, 0.19, 0.153],
      [0, 0.55, 0, 0.259, 0.151],
      [0, 0.68, 0, 0.115],
    ],
    "y",
    0.106,
  );
  oval(hips, leather, 0, 0.146, 0, 0.196, 0.058, 0.158);
  oval(hips, gilt, 0, 0.15, -0.161, 0.053, 0.061, 0.017);
  for (const side of [-1, 1]) {
    const tag = side > 0 ? "R" : "L";
    const hip = joint(hips, "Thigh" + tag, side * 0.133, 0, 0);
    const knee = joint(hip, "Knee" + tag, 0, -0.448, -0.02);
    const boot = joint(knee, "Foot" + tag, 0, -0.431, 0.019);
    boots.push({ hip, knee, boot, side });
    skin(
      leather,
      [hip, knee],
      [
        [0, 0.075, 0, 0.087],
        [0, -0.122, 0, 0.132],
        [0, -0.31, -0.017, 0.111],
        [0, -0.445, -0.02, 0.094],
        [0, -0.56, -0.012, 0.092],
      ],
    );
    oval(knee, gilt, 0, 0, -0.058, 0.102, 0.103, 0.064);
    tube(knee, dark, [
      [0, -0.025, 0, 0.101],
      [0, -0.154, 0.01, 0.112],
      [0, -0.393, 0.018, 0.071],
      [0, -0.455, 0.02, 0.076],
    ]);
    tube(knee, gilt, [
      [0, -0.084, 0, 0.119],
      [0, -0.108, 0, 0.119],
    ]);
    oval(boot, dark, 0, -0.014, -0.059, 0.091, 0.075, 0.174);
    const arm = joint(chest, "Shoulder" + tag, side * 0.221, 0.04, 0);
    const elbow = joint(arm, "Elbow" + tag, side * 0.07, -0.293, 0);
    const hand = joint(elbow, "Hand" + tag, -side * 0.046, -0.302, 0);
    arms.push({ arm, elbow, hand, side });
    skin(
      cloak,
      [arm, elbow],
      [
        [0, 0.026, 0, 0.115],
        [side * 0.049, -0.147, 0, 0.095],
        [side * 0.07, -0.294, 0, 0.08],
        [side * 0.046, -0.39, 0, 0.079],
        [side * 0.024, -0.594, 0, 0.052],
      ],
      "y",
      0.093,
    );
    tube(elbow, leather, [
      [0, -0.08, 0, 0.092],
      [-side * 0.04, -0.277, 0, 0.067],
    ]);
    oval(hand, leather, 0, -0.035, 0, 0.067, 0.09, 0.064);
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

    const rein = new T.Line(
      new T.BufferGeometry().setFromPoints([
        new T.Vector3(),
        new T.Vector3(),
        new T.Vector3(),
      ]),
      new T.LineBasicMaterial({ color: 0x482635 }),
    );
    rein.frustumCulled = false;
    root.add(rein);
    reins.push(rein);
  }
  const face = group(hood, 0, -0.64, 0);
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
  oval(chest, gilt, 0, 0.125, 0, 0.203, 0.043, 0.177);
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
    chest,
    new T.PlaneGeometry(1, 1, 24, 30),
    paint(0xffffff, { map: embroidery, side: T.DoubleSide }),
  );
  const pos = cape.geometry.attributes.position,
    uv = cape.geometry.attributes.uv;
  cape.frustumCulled = false;

  cape.position.y = -0.51;
  const anchor = new T.Vector3();
  return {
    ...bind(),
    dress: regalia({
      hood,
      chest,
      arms,
      boots,
      cloak,
      cape,
      oldFace: face,
      hips,
    }),
    update(state) {
      const {
        t,
        phase,
        f,
        turn,
        air,
        look,
        pat,
        compress,
        gesture,
        mounted,
        strafe,
        groundOffset,
        yaw,
        bridle,
        reverse,
      } = state;
      hood.rotation.y =
        look * 0.89 + 0.064 * Math.sin(t * 1.23) - strafe * 0.28;
      hood.rotation.x = 0.048 * Math.sin(t * 1.37) - pat * 0.28 + 0.145 * f;
      const cycle = phase * reverse;
      hips.position.y = mounted
        ? 0.025 * f * Math.sin(phase - 0.6) +
          0.054 * air +
          0.009 * Math.sin(2 * t)
        : 0.932 + f * (0.101 * Math.sin(cycle) ** 2 - 0.052) - compress;
      hips.rotation.y = mounted ? 0 : 0.104 * f * Math.cos(cycle);
      rider.rotation.set(
        mounted
          ? -0.04 -
              0.235 * f -
              0.061 * f * Math.cos(phase) -
              pat * 0.39 -
              air * 0.21 -
              compress
          : -0.145 * f - 0.11 * air,
        look * 0.18 - strafe * 0.33,
        mounted ? -0.054 * turn * f : 0.038 * f * Math.sin(cycle),
      );
      chest.rotation.y = mounted
        ? -0.045 * f * Math.sin(phase)
        : -0.225 * f * Math.cos(cycle);
      chest.rotation.x = 0.022 * Math.sin(2 * t) - 0.046 * air;
      for (const { hip, knee, boot, side } of boots) {
        const step = (((cycle / TAU + (side > 0 ? 0.5 : 0)) % 1) + 1) % 1;
        const stance = 0.292,
          swing = clamp((step - stance) / (1 - stance), 0, 1);
        const reach =
          f *
          (step < stance
            ? step / stance - 0.5
            : -0.5 * Math.cos(Math.PI * swing)) *
          0.95;
        const fold = f * Math.sin(Math.PI * swing) ** 2 * 0.41;
        const contact = mounted ? 0 : groundOffset(side * 0.135, reach);
        const { upper, lower } = solveLeg(
          knee,
          boot,
          hips.position.y - 0.084 - fold - contact,
          reach,
        );
        hip.rotation.set(
          mounted ? 0.92 : upper * (1 - air) + air * (side > 0 ? 1.04 : 0.2),
          mounted ? -0.17 * side : 0,
          mounted ? 0.67 * side : 0,
          "ZXY",
        );
        knee.rotation.x = mounted ? -1.24 : lower * (1 - air) - 0.69 * air;
        boot.rotation.x = mounted
          ? 0.18
          : -(upper + lower) * (1 - air) - fold * 0.57;
      }
      arms.forEach(({ arm, elbow, hand, side }, i) => {
        arm.rotation.set(
          mounted
            ? 0.41 + (i === 0 ? pat * 0.65 : 0)
            : 0.61 * side * f * Math.cos(cycle) - 0.32 * f + 0.41 * air,
          mounted ? -side * 0.14 : 0,
          side * (0.138 + 0.036 * Math.cos(phase) * f + 0.3 * air),
        );
        elbow.rotation.x = mounted
          ? 1.01 + 0.07 * Math.sin(phase) * f
          : 0.32 + 1.03 * f + 0.46 * air;
        hand.rotation.x = -0.12;
        const rein = reins[i];
        rein.visible = mounted && !!bridle;
        if (rein.visible) {
          const a = rein.geometry.attributes.position;
          root.worldToLocal(hand.getWorldPosition(anchor));
          a.setXYZ(0, anchor.x, anchor.y, anchor.z);
          root.worldToLocal(
            bridle.localToWorld(anchor.set(side * 0.134, -0.083, -0.437)),
          );
          a.setXYZ(
            1,
            side * 0.31,
            (a.getY(0) + anchor.y) * 0.5 - 0.105,
            (a.getZ(0) + anchor.z) * 0.5,
          );
          a.setXYZ(2, anchor.x, anchor.y, anchor.z);
          a.needsUpdate = true;
        }
      });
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
              (breeze.value.x * Math.cos(yaw) - breeze.value.y * Math.sin(yaw)),
          0.663 - h * (1.11 - 0.32 * f) + u * u * h * 0.6 + fold * h,
          0.14 +
            (mounted ? 0.54 : 0.21) * h +
            (mounted ? 0.16 : 0.07) * h * h +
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
