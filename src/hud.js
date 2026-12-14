import "./ui.css";
import { random, height, road, TAU, EDGE } from "./world.js";
const $ = (id) => document.getElementById(id);
function cartography() {
  const map = document.createElement("canvas");
  map.width = map.height = 960;
  const c = map.getContext("2d"),
    r = random(54);
  c.translate(480, 480);
  c.scale(1.5, 1.5);
  for (let x = -320; x < 320; x++)
    for (let z = -320; z < 320; z++) {
      const h = height(x, z),
        d = road(x, z),
        s = height(x - 1, z - 1) - h;
      const l =
        (h < 0 ? 32 : 26) +
        (r() - 0.5) * 6 +
        (h < 0 ? h * 0.46 : s * 6 + Math.sin(z * 0.09) * 3);
      c.fillStyle =
        h < 0
          ? "hsl(192 59% " + l + "%)"
          : d < 2.85
            ? "#d1a864"
            : d < 4
              ? "#694e39"
              : h < 0.65
                ? "#75baad"
                : h > 14
                  ? "hsl(38 20% " + l + "%)"
                  : "hsl(" +
                    (153 + 16 * Math.cos(x * 0.033)) +
                    " 34% " +
                    l +
                    "%)";
      c.fillRect(x, z, 1.1, 1.1);
    }
  for (let i = 0; i < 18000; i++) {
    const x = r() * 640 - 320,
      z = r() * 640 - 320,
      h = height(x, z);
    if (h < 1 || road(x, z) < 6) continue;
    const s = 1.5 + 2.6 * r();
    if (h > 13) {
      c.fillStyle = "#35373a";
      c.beginPath();
      c.moveTo(x - s * 2, z);
      c.lineTo(x, z - s * 3);
      c.lineTo(x + s * 2, z);
      c.fill();
      c.fillStyle = "#a89974";
      c.lineTo(x, z - s * 0.7);
      c.lineTo(x, z - s * 3);
      c.fill();
    } else {
      for (const k of [1, 0]) {
        c.fillStyle = k ? "#12293a80" : r() < 0.23 ? "#646191" : "#427957";
        c.beginPath();
        c.arc(x + k, z + k, s, 0, TAU);
        c.fill();
      }
    }
  }
  c.strokeStyle = "#ffe09d7a";
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(0, 0, EDGE, 0, TAU);
  c.stroke();
  return map;
}
function marker(c, x, y, heading) {
  c.save();
  c.translate(x, y);
  c.rotate(-heading);
  c.shadowColor = "#111629";
  c.shadowBlur = 9;
  c.fillStyle = "#a7ffff";
  c.strokeStyle = "#11243e";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, -23);
  c.lineTo(16, 17);
  c.lineTo(0, 10);
  c.lineTo(-16, 17);
  c.closePath();
  c.stroke();
  c.fill();
  c.restore();
}
export function hud(audio, reset) {
  const map = cartography(),
    radar = $("radar").getContext("2d"),
    compass = $("compass").getContext("2d"),
    panel = $("panel");
  let current,
    frames = 0;
  function atlas(p) {
    const c = $("atlas").getContext("2d");
    c.drawImage(map, 0, 0);
    c.save();
    c.textAlign = "center";
    c.font = "600 26px Cinzel";
    c.fillStyle = "#fff0bc";
    c.lineWidth = 6;
    c.strokeStyle = "#111627c7";
    c.lineJoin = "round";
    for (const [name, x, z] of [
      ["Moonveil Grove", 190, 33],
      ["Silverleaf Pass", 12, 177],
      ["Starfall Rise", 25, -162],
      ["The Wildheart", 4, -28],
      ["Duskwind Hollow", -128, 59],
      ["Mirrorwater", 115, -47],
      ["Sapphire Strand", -210, -77],
    ]) {
      c.strokeText(name, 480 + 1.5 * x, 480 + 1.5 * z);
      c.fillText(name, 480 + 1.5 * x, 480 + 1.5 * z);
    }
    c.restore();
    marker(c, 480 + p.x * 1.5, 480 + p.z * 1.5, p.angle);
  }
  function open(isMap) {
    if (panel.open) {
      panel.close();
      return;
    }
    $("options").hidden = isMap;
    $("mapview").hidden = !isMap;
    if (isMap) atlas(current);
    panel.showModal();
  }
  $("mini").onclick = () => open(true);
  $("settings").onclick = () => open(false);
  document.querySelector(".close").onclick = () => panel.close();
  $("return").onclick = () => {
    reset();
    panel.close();
  };
  $("expand").onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
  $("mute").onclick = () => {
    $("waves").setAttribute(
      "d",
      audio.toggle() ? "M16 9l6 6m0-6-6 6" : "M16 8q4 4 0 8m3-11q7 7 0 14",
    );
  };
  for (const id of ["music", "forest"])
    $(id).oninput = (e) => audio.volume(id, e.target.value / 100);
  addEventListener("pointerdown", audio.start);
  addEventListener("keydown", (e) => {
    if (e.repeat) return;
    audio.start();
    if (e.code === "Escape") {
      e.preventDefault();
      open(false);
    }
    if (e.code === "KeyM") open(true);
    if (e.code === "KeyV") $("mute").click();
    if (e.code === "KeyF") $("expand").click();
    if (e.code === "KeyH") $("hud").hidden = !$("hud").hidden;
  });
  return {
    panel,
    draw(p, angle, region, auto, slow) {
      current = p;
      if (frames++ % 2) return;
      const s = 176;
      radar.drawImage(
        map,
        480 + p.x * 1.5 - s / 2,
        480 + p.z * 1.5 - s / 2,
        s,
        s,
        0,
        0,
        318,
        318,
      );
      const shade = radar.createRadialGradient(159, 159, 89, 159, 159, 160);
      shade.addColorStop(0, "#080c2200");
      shade.addColorStop(1, "#08092dcc");
      radar.fillStyle = shade;
      radar.fillRect(0, 0, 318, 318);
      marker(radar, 159, 159, p.angle);
      $("region").textContent = region;
      $("pace").textContent =
        (auto ? "Guided ride  ·  " : "") +
        (slow ? "Base speed" : "+100% Mount speed");
      $("hints").style.opacity = Math.abs(p.speed) > 0.3 ? 0 : 1;
      const c = compass;
      c.clearRect(0, 0, 720, 72);
      c.fillStyle = "#fae1aa";
      c.textAlign = "center";
      c.font = "600 28px Cinzel";
      c.shadowColor = "#080516";
      c.shadowBlur = 8;
      c.fillRect(0, 54, 720, 2);
      for (let j = -24; j < 24; j++) {
        const d = angle + (TAU * j) / 48,
          x = 360 + Math.atan2(Math.sin(d), Math.cos(d)) * 380;
        if (x < 0 || x > 720) continue;
        if (j % 6 === 0)
          c.fillText(
            ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][(j / 6 + 8) % 8],
            x,
            33,
          );
        c.fillRect(x - 1, 55, 2, j % 6 === 0 ? -14 : -7);
      }
    },
  };
}
