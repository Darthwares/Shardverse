import { texture } from "./art.js";
import { TAU } from "./world.js";

export const plant = {
  bent: 0,
  meadow: 1,
  fescue: 2,
  oats: 3,
  hosta: 4,
  rose: 5,
  lupine: 6,
  star: 7,
  myrtle: 8,
  plum: 9,
  azalea: 10,
  laurel: 11,
  rush: 12,
  cattail: 13,
  silver: 14,
  moss: 15,
};

// Four rows of cutouts, painted at startup. Leave a gutter for mipmaps.
export function herbarium() {
  return texture(1536, (c, s, r) => {
    const oval = (x, y, w, h, a, ink) => {
      c.fillStyle = ink;
      c.beginPath();
      c.ellipse(x, y, w, h, a, 0, TAU);
      c.fill();
    };
    const gradient = (x, y, u, v, ...inks) => {
      const g = c.createLinearGradient(x, y, u, v);
      inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink));
      return g;
    };
    function blade(x, y, u, v, bow, w, ink) {
      c.fillStyle = ink;
      const a = (x + u) * 0.5 + bow,
        b = (y + v) * 0.5 - Math.abs(bow) * 0.85;
      c.beginPath();
      c.moveTo(x - w * 0.25, y);
      c.quadraticCurveTo(a - w, b, u, v);
      c.quadraticCurveTo(a + w, b + w, x + w * 0.25, y);
      c.fill();
    }
    function petals(x, y, size, ink) {
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5;
        oval(
          x + Math.cos(a) * size * 0.6,
          y + Math.sin(a) * size * 0.53,
          size * 0.63,
          size * 0.38,
          a,
          ink,
        );
      }
      oval(x, y, size * 0.32, size * 0.29, 0, "#ffe398");
    }
    function grass(t) {
      const reeds = t === plant.rush || t === plant.cattail;
      const shades = {
        0: ["#177869", "#7ee5a1"],
        1: ["#48a56e", "#e4ee96"],
        2: ["#197c96", "#77edeb"],
        3: ["#62a273", "#f0d497"],
        12: ["#368e77", "#bceb94"],
        13: ["#186964", "#86e6b9"],
      }[t];
      for (let i = 0; i < 104; i++) {
        const x = 31 + r() * 195,
          f = (x - 128) / 100,
          u = 125 + f * 101 + r() * 19,
          v = 28 + r() * 144 + (reeds ? 12 : 64) * f * f;
        const ink = gradient(
          x,
          252,
          u,
          v,
          "#11243f",
          shades[0],
          r() < 0.46 ? shades[1] : shades[0],
        );
        blade(
          x,
          256,
          u,
          v,
          (reeds ? 0.2 : 0.65) * (u - x - 45 * f),
          reeds ? 5 + r() * 5 : 3 + r() * 6,
          ink,
        );
      }
      if (t === plant.oats || t === plant.cattail) {
        for (let i = 0; i < 10; i++) {
          const x = 38 + i * 19,
            u = x + r() * 32 - 16,
            y = 47 + r() * 104;
          c.save();
          c.translate(u, y);
          c.rotate(Math.atan2(u - x, 252 - y));
          c.fillStyle = "#9ac185";
          c.fillRect(-1.4, 0, 2.8, 218 - y + 43);
          if (reeds) {
            oval(0, 0, 5, 24, 0, "#984e3b");
            oval(-2, -4, 1.7, 18, 0, "#eaa863");
          } else
            for (let j = 0; j < 9; j++)
              oval(
                j % 2 ? 3 : -3,
                -j * 3.8,
                2.6,
                7,
                j % 2 ? 0.46 : -0.46,
                j < 5 ? "#eeb672" : "#fff2b1",
              );
          c.restore();
        }
      }
    }
    function rosette(t) {
      for (let i = 0; i < 25; i++) {
        const x = 105 + r() * 46,
          u = 14 + r() * 228,
          y = 32 + i * 6 + r() * 28,
          w = 14 + r() * 20,
          tip = t === plant.silver ? "#afffe4" : "#98eb79",
          bow = (u - x) * -0.26;
        blade(
          x,
          253,
          u,
          y,
          bow,
          w,
          gradient(x, 245, u, y, "#152d48", i % 2 ? "#197965" : "#269f87", tip),
        );
        blade(x, 253, u, y, bow, 1.8, tip);
      }
    }
    function spikes(t) {
      const star = t === plant.star;
      for (let i = 0; i < 14; i++) {
        const u = 27 + r() * 202,
          x = 68 + r() * 120,
          y = star ? 29 + r() * 135 : 93 + r() * 93;
        c.strokeStyle = "#67bb83";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x, 254);
        c.lineTo(u, y);
        c.stroke();
        for (let j = 0; j < 7; j++) {
          const h = r() * 0.6 + 0.24;
          oval(
            u + (x - u) * h + (j % 2 ? 8 : -8),
            y + (254 - y) * h,
            6,
            17,
            j % 2 ? 0.8 : -0.8,
            j % 2 ? "#218172" : "#64be77",
          );
        }
        if (star) petals(u, y, 7 + r() * 6, i % 3 ? "#fff1ce" : "#ffc567");
        else
          for (let j = 0; j < 13; j++) {
            const ink =
              t === plant.rose
                ? ["#c33983", "#ff69ae", "#ffcfdd"]
                : ["#6536bd", "#ab74fc", "#e1caff"];
            const w = 10 - j * 0.49;
            oval(
              u + (j % 2 ? 1 : -1) * w * 0.47,
              y - j * 5.7,
              w,
              w * 0.78,
              j % 2 ? -0.5 : 0.5,
              ink[Math.floor(j / 5)],
            );
            oval(u - 2, y - j * 5.7 - 2, w * 0.45, 2.2, 0, "#ffcffa");
          }
      }
    }
    function bush(t) {
      const inks = {
        8: ["#112d40", "#155748", "#288964", "#56b878", "#a2e495"],
        9: ["#281938", "#482758", "#743e84", "#b166ae", "#f2a4d9"],
        10: ["#14223e", "#17445a", "#226376", "#418e83", "#71cd95"],
        11: ["#101e3a", "#15405a", "#14656b", "#269697", "#65d5b5"],
        15: ["#142d48", "#1b664c", "#309858", "#72bf6b", "#d3ef87"],
      }[t];
      for (let i = 0; i < 95; i++) {
        const f = r() * 2 - 1,
          x = 128 + f * 93,
          y = 38 + f * f * 71 + r() * 131;
        const light = Math.min(4, Math.floor(1 + (228 - y) / 69 + r()));
        blade(118 + 24 * r(), 255, x, y, 12 * f, 4, "#373144");
        for (let k = 0; k < 29; k++) {
          const a = r() * TAU,
            d = Math.sqrt(r()),
            u = x + Math.cos(a) * d * 21,
            v = y + Math.sin(a) * d * 23;
          const tone = Math.max(
            0,
            light - (v > y ? 2 : 1) + (r() < 0.24 ? 1 : 0),
          );
          oval(
            u,
            v,
            5 + r() * 3,
            7 + r() * 8,
            Math.sin(a) * 0.9 + f,
            inks[tone],
          );
          if (t === plant.azalea && k === 27 && i % 2 === 0)
            petals(u, v, 5 + r() * 4, i % 4 ? "#ff78a9" : "#ffb2d2");
          if (t === plant.myrtle && k === 27 && i % 3 === 0)
            oval(u, v, 3, 4, 0, "#79e2fb");
        }
      }
    }
    for (let t = 0; t < 16; t++) {
      c.save();
      c.translate(((t % 4) * s) / 4, (Math.floor(t / 4) * s) / 4);
      c.scale(s / 1024, s / 1024);
      c.beginPath();
      c.rect(4, 4, 248, 248);
      c.clip();
      if (t <= 3 || t === 12 || t === 13) grass(t);
      else if (t === 4 || t === 14) rosette(t);
      else if (t <= 7) spikes(t);
      else bush(t);
      c.restore();
    }
  });
}
