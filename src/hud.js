import "./ui.css";
import { climate as sky, seasons } from "./climate.js";
import { random, halls, height, road, TAU, EDGE } from "./world.js";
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
                : h > 30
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
    if (h > 30) {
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
  for (const h of halls) {
    c.save();
    c.translate(h.x, h.z);
    c.fillStyle = "#ffdf93";
    c.strokeStyle = "#351832";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-8, -1);
    c.lineTo(0, -9);
    c.lineTo(8, -1);
    c.lineTo(6, -1);
    c.lineTo(6, 7);
    c.lineTo(-6, 7);
    c.lineTo(-6, -1);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "#381834";
    c.fillRect(-2, 1, 4, 6);
    c.restore();
  }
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
export function hud(audio, reset, travel, lament) {
  const map = cartography(),
    radar = $("radar").getContext("2d"),
    compass = $("compass").getContext("2d"),
    panel = $("panel");
  let current,
    frames = 0;
  function questPin(ctx, x, z) {
    const goal = current?.goal;
    if (!goal) return;
    const dx = goal[0] - x,
      dz = goal[1] - z;
    const scale =
      x === 0 && z === 0
        ? 1.5
        : Math.min(318 / 176, 136 / (Math.hypot(dx, dz) || 1));
    const start = x === 0 && z === 0 ? 480 : 159;
    ctx.save();
    ctx.translate(start + dx * scale, start + dz * scale);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#ffda71";
    ctx.strokeStyle = "#311835";
    ctx.lineWidth = 3;
    ctx.fillRect(-8, -8, 16, 16);
    ctx.strokeRect(-8, -8, 16, 16);
    ctx.restore();
  }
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
    questPin(c, 0, 0);
    marker(c, 480 + p.x * 1.5, 480 + p.z * 1.5, p.angle);
  }
  const clock = () =>
    [Math.floor(sky.hour), Math.floor((sky.hour % 1) * 60)]
      .map((v) => String(v).padStart(2, "0"))
      .join(":");
  function button(group, name, action) {
    const b = document.createElement("button");
    b.textContent = name;
    b.onclick = action;
    $(group).append(b);
    return b;
  }
  const modes = ["Auto", "Clear", "Rain", "Snow"];
  const preset = [6.3, 12, 17.65, 0];
  function sync() {
    $("clock").value = clock();
    $("hour").value = sky.hour;
    $("cycle").checked = sky.running;
    for (const [id, k] of [
      ["seasons", sky.season],
      ["weather", modes.indexOf(sky.weather)],
      ["hours", preset.indexOf(sky.hour)],
    ])
      Array.from($(id).children).forEach((b, i) =>
        b.setAttribute("aria-pressed", i === k),
      );
  }
  seasons.forEach((name, i) =>
    button("seasons", name, () => {
      sky.season = i;
      sync();
    }),
  );
  modes.forEach((name) =>
    button("weather", name, () => {
      sky.weather = name;
      sync();
    }),
  );
  ["Dawn", "Noon", "Dusk", "Night"].forEach((name, i) =>
    button("hours", name, () => {
      sky.hour = preset[i];
      sync();
    }),
  );
  $("hour").oninput = (e) => {
    sky.hour = Number(e.target.value);
    sync();
  };
  $("cycle").onchange = (e) => (sky.running = e.target.checked);
  $("resume").onclick = () => panel.close();
  for (const h of halls)
    button("destinations", h.name, () => {
      travel(h);
      panel.close();
    }).title = "Travel to " + h.name;
  const instrumental = { name: "Six Bells" };
  const variants = [...lament.recordings, instrumental, ...lament.takes];
  let selected;
  function showLine(time) {
    const line = selected.cues.find((c) => time >= c.start && time < c.end);
    const original = line?.original ?? "✦  ✦  ✦  ✦  ✦  ✦  ◇";
    if ($("elvish").textContent === original) return;
    $("elvish").textContent = original;
    $("translation").textContent =
      line?.english ?? "The seventh bell is for the king’s return.";
  }
  function choose(take) {
    selected = take;
    $("verse").hidden = !take.cues;
    if (take.cues) showLine(0);
    $("trackTime").hidden = !take.file;
    $("seek").value = 0;
    $("elapsed").textContent = "0:00";
    $("duration").textContent = "";
    const external = take.id && !take.file;
    $("composition").textContent =
      take.title || (take === instrumental ? take.name : lament.title);
    $("songs").classList.toggle("streaming", !!external);
    Array.from($("performances").children).forEach((b, i) =>
      b.setAttribute("aria-pressed", variants[i] === take),
    );
    $("listen").replaceChildren();
    $("atSuno").hidden = !take.id;
    if (take.id) $("atSuno").href = "https://suno.com/song/" + take.id;
    if (external) {
      const frame = document.createElement("iframe");
      frame.title = take.name + " · " + take.title;
      frame.allow = "autoplay; encrypted-media";
      frame.src = "https://suno.com/embed/" + take.id;
      $("listen").append(frame);
      $("songHelp").textContent =
        "Press play in Suno, then return to the trail. Choose Seven Bells to resume the background playlist.";
    } else {
      $("songHelp").textContent = take.file
        ? take.cues
          ? "A queen waits at the gate for her king to return from war. Sung in Neo-Quenya, with an English translation."
          : "Four recordings alternate as you ride. Six Bells plays the instrumental. Choral and Solo open Suno."
        : audio.failed
          ? "The recording couldn’t load. Playing Six Bells instead. Select any recording to retry."
          : "Six minutes of harp, strings and bells, performed in your browser.";
    }
  }
  for (const take of variants)
    button("performances", take.name, () => {
      if (audio.muted) $("mute").click();
      if (take === selected) return;
      if (take.file) audio.select("recording", lament.recordings.indexOf(take));
      else {
        choose(take);
        audio.select(take.id ? "stream" : "instrumental");
      }
    });
  const songTime = (t) =>
    Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  audio.onProgress = (time, duration) => {
    if (selected.cues) showLine(time);
    $("elapsed").textContent = songTime(time);
    $("duration").textContent = songTime(duration);
    $("seek").max = duration;
    $("seek").value = time;
  };
  $("seek").oninput = (e) => audio.seek(Number(e.target.value));
  audio.onTrack = (i) => choose(lament.recordings[i]);
  audio.onFallback = () => choose(instrumental);
  choose(variants[0]);
  $("continueRide").onclick = () => panel.close();
  $("songs").onclick = () => open(false, false, true);
  function open(isMap, almanac = false, songs = false) {
    if (panel.open) {
      panel.close();
      return;
    }
    $("almanac").hidden = !almanac;
    if (almanac) sync();
    $("score").hidden = !songs;
    $("options").hidden = isMap || almanac || songs;
    $("mapview").hidden = !isMap;
    if (isMap) atlas(current);
    panel.showModal();
  }
  $("climate").onclick = () => open(false, true);
  $("mini").onclick = () => open(true);
  $("settings").onclick = () => open(false);
  $("backToWorld").onclick = () => panel.close();
  const optionTabs = document.querySelectorAll("#optionsTabs button");
  const panes = document.querySelectorAll(".settingsPane");
  optionTabs.forEach(
    (tab, i) =>
      (tab.onclick = () => {
        panes.forEach((pane, k) => {
          pane.hidden = k !== i;
          optionTabs[k].setAttribute("aria-pressed", k === i);
        });
      }),
  );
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
    if (selected.id && !selected.file) {
      choose(instrumental);
      audio.select("instrumental");
    }
    $("waves").setAttribute(
      "d",
      audio.toggle() ? "M16 9l6 6m0-6-6 6" : "M16 8q4 4 0 8m3-11q7 7 0 14",
    );
  };
  for (const id of ["music", "forest", "rain", "steps", "voice", "effects"]) {
    const key = "shardverse.volume." + id;
    try {
      $(id).value = localStorage.getItem(key) ?? $(id).value;
    } catch {}
    audio.volume(id, Number($(id).value) / 100);
    $(id).oninput = () => {
      audio.volume(id, Number($(id).value) / 100);
      try {
        localStorage.setItem(key, $(id).value);
      } catch {}
    };
  }
  addEventListener("pointerdown", audio.start);
  addEventListener("click", audio.start);
  addEventListener("keydown", (e) => {
    if (e.repeat) return;
    audio.start();
    if (e.code === "Escape") {
      e.preventDefault();
      open(false);
    }
    if (e.code === "KeyL") open(false, false, true);
    if (e.code === "KeyT") open(false, true);
    if (e.code === "KeyM") open(true);
    if (e.code === "KeyV") $("mute").click();
    if (e.code === "KeyF") $("expand").click();
    if (e.code === "KeyH") $("hud").hidden = !$("hud").hidden;
  });
  return {
    panel,
    draw(p, angle, region, auto, slow, cruise) {
      current = p;
      if (frames++ % 2) return;
      const status =
        seasons[sky.season] + "  ·  " + sky.condition + "  ·  " + clock();
      if ($("conditions").textContent !== status)
        $("conditions").textContent = status;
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
      questPin(radar, p.x, p.z);
      marker(radar, 159, 159, p.angle);
      $("region").textContent = region;
      $("traveler").textContent = p.mounted ? "Moonstag" : "Wayfarer";
      $("toggle").textContent = p.mounted ? "Dismount" : "Mount";
      $("pace").textContent =
        (auto ? "Guided ride  ·  " : cruise ? "Auto ride  ·  " : "") +
        (p.mounted
          ? slow
            ? "Base speed"
            : "+100% Mount speed"
          : slow
            ? "Walking"
            : "On foot");
      $("hints").style.opacity = Math.hypot(p.speed, p.side) > 0.3 ? 0 : 1;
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
