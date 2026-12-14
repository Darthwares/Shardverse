import * as T from "three";
import { paint, texture } from "../art.js";
import { TAU } from "../math.js";

// Draw in a common 512-unit design space with extra resolution for the leadwork.
function painted(draw, size = 512) {
  const map = texture(size, (c, n, r) => {
    c.scale(n / 512, n / 512);
    draw(c, r);
    for (let i = 0; i < 14500; i++) {
      c.fillStyle = i % 2 ? "#ffe9b918" : "#200b2921";
      c.fillRect(r() * 512, r() * 512, 0.4 + r() * 1.7, 0.8);
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return map;
}
function grain(c, r) {
  c.fillStyle = "#ae6039";
  c.fillRect(0, 0, 512, 512);
  const knots = Array.from({ length: 13 }, () => [
    r() * 512,
    r() * 512,
    9 + r() * 22,
  ]);
  for (let i = 0; i < 560; i++) {
    const x = r() * 512,
      w = r() ** 4 * 10 + 0.48;
    c.beginPath();
    for (let y = -8; y <= 520; y += 6) {
      let u =
        x +
        3 * Math.sin(y * 0.024 + x * 0.13) +
        7 * Math.sin(y * 0.012 + x * 0.028);
      for (const [a, b, s] of knots) {
        const d = (x - a) / s;
        u += s * d * Math.exp(-d * d - (y - b) ** 2 / (s * s * 6)) * 1.3;
      }
      c.lineTo(u + r() * 1.8, y);
    }
    c.strokeStyle = ["#50203563", "#f5ac6957", "#57203655", "#fff19631"][i % 4];
    c.lineWidth = w;
    c.stroke();
  }
  for (const [x, y, s] of knots)
    for (let i = 1; i <= 4; i++) {
      c.beginPath();
      c.ellipse(x, y, s * 0.125 * i, s * 0.42 * i, 0.08, 0, TAU);
      c.strokeStyle = i % 2 ? "#59203484" : "#ffb75b72";
      c.lineWidth = 2;
      c.stroke();
    }
}
function masonry(c, r) {
  c.fillStyle = "#302237";
  c.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 8; j++)
    for (let i = -1; i < 4; i++) {
      const x = 128 * i + 64 * (j % 2),
        y = j * 64;
      const g = c.createLinearGradient(0, y, 0, y + 64);
      const color = 45 + r() * 17;
      for (const [a, d] of [
        [0, 24],
        [0.14, 4],
        [0.73, 0],
        [1, -24],
      ])
        g.addColorStop(a, "hsl(258 12% " + (color + d) + "%)");
      c.beginPath();
      c.moveTo(x + 9, y + 2);
      for (const [u, v] of [
        [116, 2],
        [126, 10],
        [125, 53],
        [117, 62],
        [12, 61],
        [2, 55],
        [2, 11],
      ])
        c.lineTo(x + u + r() * 2, y + v + r() * 2);
      c.closePath();
      c.fillStyle = g;
      c.fill();
      c.save();
      c.clip();
      for (let k = 0; k < 45; k++) {
        c.fillStyle = k % 3 ? "#452f451c" : "#ffdeb327";
        c.beginPath();
        c.ellipse(
          x + r() * 128,
          y + r() * 64,
          3 + r() * 23,
          1 + r() * 5,
          r() * 0.2,
          0,
          TAU,
        );
        c.fill();
      }
      c.restore();
    }
}
function tiles(c, r) {
  c.fillStyle = "#171733";
  c.fillRect(0, 0, 512, 512);
  for (let j = -2; j < 8; j++)
    for (let i = -1; i < 8; i++) {
      const x = 64 * i + 32 * (j & 1),
        y = 64 * j;
      const g = c.createLinearGradient(x, y, x + 8, y + 85);
      g.addColorStop(0.22, "#35365e");
      g.addColorStop(0.83, "hsl(242 30% " + (60 + r() * 22) + "%)");
      g.addColorStop(1, "#ddd4f4");
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 64, y);
      c.lineTo(x + 64, y + 52);
      c.quadraticCurveTo(x + 63, y + 77, x + 32, y + 87);
      c.quadraticCurveTo(x + 1, y + 77, x, y + 52);
      c.closePath();
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = "#23223b";
      c.lineWidth = 3;
      c.stroke();
      c.beginPath();
      c.moveTo(x + 8, y + 52);
      c.quadraticCurveTo(x + 32, y + 94, x + 56, y + 52);
      c.strokeStyle = "#ece6fa66";
      c.lineWidth = 2;
      c.stroke();
    }
}
function star(c, x, y, w, h, fill) {
  c.beginPath();
  c.moveTo(x, y - h);
  c.lineTo(x + w, y);
  c.lineTo(x, y + h);
  c.lineTo(x - w, y);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
function rosette(c, x, y, r, n, glass) {
  c.save();
  c.translate(x, y);
  for (let j = 0; j < n; j++) {
    c.rotate(TAU / n);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-0.26 * r, -0.4 * r, -0.18 * r, -0.72 * r, 0, -r);
    c.bezierCurveTo(0.18 * r, -0.72 * r, 0.26 * r, -0.4 * r, 0, 0);
    c.fillStyle = glass
      ? j % 2
        ? "#ffb04e"
        : "#fff2b0"
      : j % 2
        ? "#c79850"
        : "#64b7b3";
    c.fill();
    c.strokeStyle = glass ? "#563347" : "#ffe5a6";
    c.lineWidth = r * 0.025;
    c.stroke();
  }
  star(c, 0, 0, r * 0.19, r * 0.32, "#fff6b2");
  c.restore();
}
function glass(c, round) {
  const g = c.createRadialGradient(256, 263, 35, 256, 260, 270);
  g.addColorStop(0, "#ffffd0");
  g.addColorStop(0.56, "#ffac42");
  g.addColorStop(0.84, "#cd553c");
  g.addColorStop(1, "#593161");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
  c.strokeStyle = "#6b324b99";
  c.lineWidth = 5;
  c.beginPath();
  for (let i = -600; i < 1024; i += 86)
    for (const sign of [-1, 1]) {
      c.moveTo(i, 0);
      c.lineTo(i + sign * 360, 512);
    }
  c.stroke();
  if (round) {
    for (const radius of [241, 218, 172, 86]) {
      c.beginPath();
      c.arc(256, 256, radius, 0, TAU);
      c.strokeStyle = "#632c40";
      c.lineWidth = 9;
      c.stroke();
    }
    for (let i = 0; i < 16; i++) {
      c.save();
      c.translate(256, 256);
      c.rotate((i * TAU) / 16);
      star(c, 0, -195, 26, 46, "#66e0df");
      c.restore();
    }
    rosette(c, 256, 256, 173, 12, true);
  } else {
    for (const sign of [-1, 1]) {
      c.save();
      c.translate(256, 0);
      c.scale(sign, 1);
      c.beginPath();
      c.moveTo(0, 512);
      c.bezierCurveTo(0, 351, 228, 297, 0, 108);
      c.bezierCurveTo(128, 175, 245, 242, 212, 335);
      c.quadraticCurveTo(145, 442, 0, 512);
      c.fillStyle = "#32b5b5bb";
      c.fill();
      c.strokeStyle = "#552746";
      c.lineWidth = 13;
      c.stroke();
      c.restore();
    }
    rosette(c, 256, 271, 100, 8, true);
  }
}
function cloth(c, r, runner) {
  const g = c.createLinearGradient(0, 0, 512, 0);
  for (const [x, col] of [
    [0, "#492d42"],
    [0.33, "#dfb7ab"],
    [0.5, "#ffddc4"],
    [0.78, "#d59c96"],
    [1, "#37273e"],
  ])
    g.addColorStop(x, col);
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i++) {
    c.fillStyle = i % 2 ? "#21133a2b" : "#ffffea21";
    c.fillRect(i, 0, 1, 512);
    c.fillRect(0, i, 512, 1);
  }
  for (const d of [12, 20, 60, 66]) {
    c.fillStyle = "#ffe4af";
    for (const x of [d, 512 - d]) c.fillRect(x, 0, 3, 512);
  }
  for (const x of [41, 471])
    for (let y = 16; y < 512; y += 32) star(c, x, y, 12, 17, "#ffe6a6");
  if (runner) {
    rosette(c, 256, 256, 152, 12, false);
    for (const y of [0, 512]) rosette(c, 256, y, 73, 8, false);
    for (let i = 0; i < 32; i++) {
      const a = (i * TAU) / 32;
      star(
        c,
        256 + 178 * Math.cos(a),
        256 + 178 * Math.sin(a),
        5,
        9,
        "#ffeca1",
      );
    }
  } else {
    c.fillStyle = "#ffdf94";
    c.beginPath();
    c.arc(256, 130, 77, 0.24, Math.PI - 0.24);
    c.bezierCurveTo(213, 194, 299, 194, 331, 148);
    c.fill();
    star(c, 256, 111, 21, 48, "#ffecc5");
    for (const sign of [-1, 1]) {
      c.save();
      c.translate(256, 0);
      c.scale(sign, 1);
      for (let j = 0; j < 4; j++) {
        c.beginPath();
        c.moveTo(0, 420);
        c.bezierCurveTo(-16, 310, 46, 360 - j * 44, 144 - j * 28, 245 - j * 9);
        c.quadraticCurveTo(35, 359 - j * 49, 19, 405);
        c.fillStyle = "#ffde94";
        c.fill();
        star(c, 150 - 28 * j, 226 - j * 9, 10, 17, "#fff5af");
      }
      c.restore();
    }
    rosette(c, 256, 406, 49, 8, false);
  }
}

export function lodgeArt() {
  const wood = painted(grain),
    stone = painted(masonry),
    scale = painted(tiles),
    rug = painted((c, r) => cloth(c, r, true)),
    banner = painted((c, r) => cloth(c, r, false));
  const lime = painted((c, r) => {
    c.fillStyle = "#efd8af";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5400; i++) {
      c.fillStyle = i % 2 ? "#af61551a" : "#fff8cd28";
      c.beginPath();
      c.ellipse(
        r() * 512,
        r() * 512,
        1 + r() * 20,
        1 + r() * 7,
        r() - 0.5,
        0,
        TAU,
      );
      c.fill();
    }
  });
  const relief = (color, map, height) =>
    paint(color, { map, bumpMap: map, bumpScale: height, roughness: 0.86 });
  const pane = (round) =>
    new T.MeshBasicMaterial({
      map: painted((c) => glass(c, round)),
      side: T.DoubleSide,
    });
  return {
    timber: relief(0xc496a4, wood, 0.055),
    boards: relief(0xe7c4ab, wood, 0.048),
    base: relief(0xcbc6cc, stone, 0.08),
    plaster: relief(0xffe7de, lime, 0.042),
    window: pane(false),
    rose: pane(true),
    roof: (tint) =>
      paint(tint, {
        map: scale,
        bumpMap: scale,
        bumpScale: 0.08,
        side: T.DoubleSide,
      }),
    carpet: (tint) => {
      const m = relief(tint, rug, 0.018);
      return m;
    },
    banner: (tint) => relief(tint, banner, 0.019),
  };
}
