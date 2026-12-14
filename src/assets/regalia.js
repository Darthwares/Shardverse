import * as T from "three";
import { paint, mesh, oval, group, tube, unlit, texture } from "../art.js";
import { bake } from "./detail.js";
import { sets, skins, hairs, classes } from "../rpg/library.js";

// Sculpt the cheek, jaw and bridge along a ring profile. The UV seam is at
// the nape so that painted markings can run uninterrupted across the nose.
function portrait(parent, hero) {
  const complexion = skins[hero.skin],
    eye = ["#57f9ff", "#ffc058", "#b698ff", "#91ff8f"][hero.eyes];
  const face = texture(512, (c, s) => {
    c.fillStyle = complexion;
    c.fillRect(0, 0, s, s);
    const spot = (x, y, w, h, col, tilt = 0) => {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, w, h, tilt, 0, Math.PI * 2);
      c.fill();
    };
    const shade = c.createLinearGradient(0, 0, 0, 512);
    shade.addColorStop(0, "#120529aa");
    shade.addColorStop(0.5, "#ffddad13");
    shade.addColorStop(1, "#27104188");
    c.fillStyle = shade;
    c.fillRect(0, 0, 512, 512);
    for (const side of [-1, 1]) {
      const x = 256 + side * 34;
      spot(x, 318, 25, 20, "#c34e6337");
      spot(x, 246, 22, 11, "#291329", -side * 0.31);
      spot(x, 249, 17, 8, eye, -side * 0.27);
      spot(x, 249, 6, 8, "#172345");
      spot(x - 2, 246, 2, 3, "white");
      spot(x, 216, 24, 4, "#2c1b37", -side * 0.43);
      for (let i = 0; i < 3; i++)
        spot(
          x + side * (10 + i * 7),
          282 - i * 8,
          1.9,
          9 - i,
          eye,
          side * 0.28,
        );
      spot(256 + side * 6, 322, 3, 2, "#63394e");
    }
    spot(256, 371, 16, 6, "#8b3953");
    spot(256, 368, 15, 2, "#4d2139");
    spot(256, 375, 9, 1.4, "#ffab9c");
    spot(256, 304, 4, 8, "#ffe9b877");
  });
  const shape = new T.PlaneGeometry(1, 1, 80, 46),
    p = shape.attributes.position,
    uv = shape.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const a = (uv.getX(i) - 0.5) * Math.PI * 2,
      y = uv.getY(i),
      b = Math.sin(Math.PI * y) ** 0.46;
    const nose = 0.039 * Math.exp(-38 * a * a - 85 * (y - 0.395) ** 2);
    p.setXYZ(
      i,
      0.158 * Math.sin(a) * b * (0.77 + 0.23 * Math.min(1, y * 2.4)),
      0.018 + y * 0.391,
      -0.046 - 0.163 * b * Math.cos(a) - nose,
    );
  }
  shape.computeVertexNormals();
  mesh(parent, shape, paint(0xffffff, { map: face, side: T.DoubleSide }));
  const skin = paint(complexion),
    hair = paint(hairs[hero.hair]),
    gleam = paint(
      new T.Color(hairs[hero.hair]).lerp(new T.Color(0xffdcae), 0.15),
    );
  oval(parent, skin, 0, 0.052, 0, 0.091, 0.125, 0.09);
  oval(parent, hair, 0, 0.325, 0.003, 0.179, 0.14, 0.197);
  for (const side of [-1, 1]) {
    tube(
      parent,
      skin,
      [
        [0.13 * side, 0.179, 0, 0.044],
        [0.19 * side, 0.22, 0.008, 0.044],
        [0.337 * side, 0.343, 0.077, 0.001],
      ],
      9,
      3,
    );
    tube(
      parent,
      paint(0xa56881),
      [
        [0.15 * side, 0.192, -0.037, 0.012],
        [0.188 * side, 0.223, -0.035, 0.019],
        [0.287 * side, 0.307, 0.023, 0.001],
      ],
      7,
      2,
    );
    oval(parent, unlit(eye), side * 0.178, 0.15, -0.018, 0.012, 0.038, 0.012);
    for (let i = 0; i < 6; i++) {
      const u = i * 0.014;
      tube(
        parent,
        i % 3 ? hair : gleam,
        [
          [side * 0.025, 0.425 - u * 0.6, -0.073, 0.031],
          [side * (0.093 + u), 0.36, -0.154 + u, 0.044],
          [side * (0.151 + u * 0.26), 0.265, -0.092 + u * 2, 0.038],
          [side * (0.178 + u * 0.4), 0.125, -0.037 + u * 2, 0.026],
          [side * (0.167 + u), 0.056 - (i % 3) * 0.026, 0.053 + u, 0.001],
        ],
        7,
        3,
        0.08,
      );
    }
  }
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.035;
    tube(
      parent,
      i % 3 === 0 ? gleam : hair,
      [
        [x, 0.366, 0.066, 0.054],
        [x, 0.222, 0.115, 0.063],
        [x, 0.076, 0.13, 0.047],
        [x * 1.24, hero.cut === 0 ? -0.08 : 0.024, 0.204, 0.003],
      ],
      8,
      2,
    );
  }
  if (hero.cut === 1) oval(parent, hair, 0, 0.441, 0.109, 0.129, 0.119, 0.115);
  if (hero.cut === 2)
    for (let i = 0; i < 10; i++)
      oval(
        parent,
        i % 2 ? hair : gleam,
        0.031 * Math.cos(i * Math.PI),
        0.272 - i * 0.063,
        0.195 + i * 0.012,
        0.055 - i * 0.002,
        0.085,
        0.057,
      );
}
export function regalia({
  hood,
  chest,
  arms,
  boots,
  cloak,
  cape,
  oldFace,
  hips,
}) {
  let adornments = [];
  const original = cape.material.map;
  return (hero) => {
    for (const g of adornments) {
      g.removeFromParent();
      g.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          if (o.material !== cloak) {
            o.material.map?.dispose();
            o.material.dispose();
          }
        }
      });
    }
    adornments = [];
    const dress = (part) => {
      const root = group(part);
      adornments.push(root);
      return root;
    };
    oldFace.visible = false;
    const [crown, mantle, coat, banner, charm, shoes] = hero.gear.map(
      (i) => sets[i],
    );
    cloak.color.setHex(coat.cloth);
    const face = dress(hood);
    face.position.y = 0.058;
    portrait(face, hero);
    const gold = paint(crown.trim, { metalness: 0.38, roughness: 0.32 }),
      diamond = new T.OctahedronGeometry(0.035);
    const rank = hero.gear[0];
    for (const side of [-1, 1]) {
      tube(
        face,
        gold,
        [
          [0, 0.291, -0.224, 0.012],
          [side * 0.113, 0.341, -0.175, 0.018],
          [side * 0.171, 0.34, -0.086, 0.009],
          [side * 0.202, 0.396, 0.039, 0.001],
        ],
        8,
        3,
      );
      for (let i = 0; i < rank; i++) {
        const x = side * (0.046 + i * 0.035);
        tube(
          face,
          gold,
          [
            [x, 0.316, -0.211 + i * 0.023, 0.013],
            [x * 1.2, 0.365, -0.18 + i * 0.024, 0.022],
            [
              x * 1.46,
              0.45 + rank * 0.022 - i * 0.019,
              -0.132 + i * 0.03,
              0.001,
            ],
          ],
          7,
          2,
        );
      }
    }
    mesh(face, diamond, unlit(crown.gem), 0, 0.311, -0.23).scale.set(
      0.62,
      1.36,
      0.39,
    );
    const cuirass = dress(chest),
      belt = dress(hips);
    const edging = paint(coat.trim, { roughness: 0.32, metalness: 0.3 });
    for (let i = 0; i < 3; i++) {
      const y = 0.047 - i * 0.094;
      oval(
        cuirass,
        edging,
        0,
        y - 0.025,
        0,
        0.242 - i * 0.015,
        0.071,
        0.174 - i * 0.005,
      );
      oval(cuirass, cloak, 0, y, 0, 0.247 - i * 0.015, 0.074, 0.18 - i * 0.005);
    }
    mesh(cuirass, diamond, unlit(coat.gem), 0, 0.035, -0.188).scale.set(
      1.17,
      1.83,
      0.71,
    );
    for (const { arm, side, elbow } of arms) {
      const sleeve = dress(elbow);
      // Folded cloth edged with brass, with a narrow inset down each wrist.
      const silk = paint(mantle.cloth),
        filigree = paint(mantle.trim, { roughness: 0.31, metalness: 0.32 });
      tube(
        sleeve,
        silk,
        [
          [0, -0.084, 0, 0.101],
          [-0.016 * side, -0.16, 0, 0.099],
          [-0.043 * side, -0.269, 0, 0.073],
        ],
        12,
        3,
      );
      for (const i of [0, 1]) {
        const y = -0.113 - i * 0.136,
          x = -0.008 * side - i * 0.03 * side;
        oval(
          sleeve,
          filigree,
          x,
          y,
          0,
          0.106 - i * 0.02,
          0.018,
          0.106 - i * 0.02,
        );
      }
      tube(
        cuirass,
        edging,
        [
          [0, -0.082, -0.172, 0.011],
          [side * 0.11, -0.014, -0.166, 0.012],
          [side * 0.194, 0.075, -0.097, 0.018],
          [side * 0.214, 0.115, 0.003, 0.003],
        ],
        8,
        3,
      );
      for (let i = 0; i < 3; i++) {
        const x = side * (0.06 + i * 0.039);
        tube(
          cuirass,
          edging,
          [
            [x, -0.039 + i * 0.036, -0.176 + i * 0.016, 0.009],
            [x + side * 0.017, 0.015 + i * 0.034, -0.178 + i * 0.016, 0.015],
            [x + side * 0.018, 0.063 + i * 0.026, -0.168 + i * 0.018, 0.001],
          ],
          7,
          3,
        );
      }
      const pauldron = dress(arm);
      for (let i = 0; i <= hero.gear[1]; i++) {
        const x = side * (0.12 + i * 0.034);
        tube(
          pauldron,
          filigree,
          [
            [x, 0.04, 0.128, 0.048],
            [x + side * 0.038, 0.14, 0.104, 0.039],
            [
              x + side * 0.089,
              0.215 + hero.gear[1] * 0.038 - i * 0.032,
              0.14,
              0.002,
            ],
          ],
          6,
          2,
        );
        mesh(pauldron, diamond, unlit(mantle.gem), x, 0.102, 0.159);
      }
      oval(pauldron, silk, side * 0.123, 0.077, 0, 0.195, 0.086, 0.205);
      const shin = dress(boots.find((b) => b.side === side).knee);
      for (let i = 0; i < 2; i++)
        oval(
          shin,
          paint(i ? shoes.trim : shoes.cloth),
          0,
          -0.23 + i * 0.073,
          0.007,
          0.112,
          i ? 0.023 : 0.129,
          0.115,
        );
      mesh(shin, diamond, unlit(shoes.gem), 0, -0.183, -0.112);
      for (let i = 0; i < 4; i++)
        oval(
          belt,
          edging,
          side * (0.11 + i * 0.022),
          0.14,
          -0.127 + i * 0.032,
          0.017,
          0.028,
          0.035,
        );
    }
    const focus = dress(chest);
    const ray = unlit(classes[hero.job].color);
    const x = 0.324,
      y = 0.078,
      z = 0.237;
    for (let i = 0; i <= hero.gear[4]; i++) {
      const ring = mesh(
        focus,
        new T.TorusGeometry(0.093 + i * 0.018, 0.009, 6, 24),
        paint(charm.trim),
        x,
        y,
        z,
      );
      ring.rotation.y = 0.4 + i * 0.66;
    }
    mesh(focus, diamond, ray, x, y, z).scale.set(1.5, 2.4, 1.5);
    if (cape.material.map !== original) cape.material.map.dispose();
    cape.material.map = texture(512, (c) => {
      c.drawImage(original.image, 0, 0);
      c.globalCompositeOperation = "color";
      c.fillStyle = "#" + banner.cloth.toString(16).padStart(6, "0");
      c.fillRect(0, 0, 512, 512);
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "#" + banner.trim.toString(16).padStart(6, "0");
      if (hero.gear[3] === 4) {
        for (let i = 0; i < 40; i++) {
          const x = 61 + ((i * 137) % 392),
            y = 62 + ((i * 89) % 380);
          c.fillRect(x - 1, y - 5, 2, 10);
          c.fillRect(x - 4, y - 1, 8, 2);
        }
      }
      for (let i = 0; i < hero.gear[3]; i++)
        for (const s of [-1, 1]) {
          c.beginPath();
          c.ellipse(
            256 + s * (32 + 40 * i),
            431 - i * 26,
            8,
            28,
            s * 0.75,
            0,
            Math.PI * 2,
          );
          c.fill();
        }
    });
    for (const part of adornments) bake(part);
  };
}
