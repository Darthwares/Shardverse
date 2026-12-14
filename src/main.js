import { mouseGesture } from "./rpg/mouse.js";
import { rainSurfaces } from "./rain.js";
import { ambience } from "./shards/ashenvale-ambience.js";
import { shelterAt, passages, ring, northTrail } from "./crossings.js";
import { actors } from "./stag.js";
import { wayside } from "./wayside.js";
import { traces } from "./traces.js";
import { advanceField } from "./field.js";
import { climate, advance, precipitation } from "./climate.js";
import { loadAshenvale, lament } from "./shards/ashenvale.js";
import * as T from "three";
import { landmarks } from "./ruins.js";
import { hud } from "./hud.js";
import { adventure } from "./rpg/play.js";
import { sound } from "./sound.js";
import {
  METRES,
  leap,
  gravity,
  interior,
  halls,
  location,
  follow,
  radius,
  height,
  road,
  footing,
  clamp,
  ride,
  Obstacles,
  START,
  RUN,
  MOUNT,
  TAU,
} from "./world.js";
import { sky } from "./sky.js";
import { ground } from "./ground.js";
import { forest } from "./flora.js";

import { v } from "./art.js";
const params = new URLSearchParams(window.location.search);
if (params.get("weather") === "rain") climate.weather = "Rain";
const profile = params.has("profile");
const canvas = document.querySelector("#world");
const settings = {
  quality: "auto",
  numbers: true,
  plates: true,
  sensitivity: 100,
};
let density = 1.08;
function loadStage(value, text) {
  const el = document.getElementById("loading");
  if (el && el.querySelector("progress")) {
    el.querySelector("progress").value = value;
    document.getElementById("loadMessage").textContent = text;
  }
  return new Promise((resolve) =>
    requestAnimationFrame(() => setTimeout(resolve, 0)),
  );
}
async function enter() {
  await loadStage(17, "Painting the forest floor");
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(64, 1, 0.05, 1650);
  gl.info.autoReset = false;
  function resize() {
    if (profile) {
      gl.setPixelRatio(1);
      gl.setSize(1280, 720, false);
      canvas.style.width = "100vw";
      canvas.style.height = "100vh";
      camera.aspect = 16 / 9;
      camera.updateProjectionMatrix();
      return;
    }
    gl.setPixelRatio(
      Math.min(
        settings.quality === "low"
          ? 0.78
          : settings.quality === "high"
            ? 1.6
            : density,
        devicePixelRatio,
        2160 / innerWidth,
      ),
    );
    gl.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  for (const key of Object.keys(settings)) {
    const input = document.getElementById(key);
    const update = () => {
      settings[key] = input.type === "checkbox" ? input.checked : input.value;
      if (key === "plates")
        document.body.classList.toggle("quietTags", !input.checked);
      if (key === "quality") {
        resize();
        gl.shadowMap.autoUpdate = true;
      }
      try {
        localStorage.setItem("shardverse.pref." + key, String(settings[key]));
      } catch {}
    };
    try {
      const pref = localStorage.getItem("shardverse.pref." + key);
      if (pref !== null) {
        if (input.type === "checkbox") input.checked = pref === "true";
        else input.value = pref;
      }
    } catch {}
    input.onchange = update;
    update();
  }
  resize();
  addEventListener("resize", resize);
  const objects = new Obstacles(),
    assets = loadAshenvale(scene, objects),
    landscape = new T.Group(),
    time = ground(landscape, assets.palette),
    lighting = sky(scene, objects, time),
    surfaces = rainSurfaces();
  await loadStage(41, "Growing the elder trees");
  const trees = forest(landscape, objects, assets, surfaces),
    buildings = assets.buildings();
  await loadStage(68, "Waking the Moonstag");
  const weather = precipitation(scene, surfaces),
    trail = traces(scene),
    mount = actors(scene, assets.mount, assets.rider, {
      interior,
      footing,
      metres: METRES,
    }),
    ruins = landmarks(scene, objects),
    details = wayside(landscape, objects, assets.rock);
  scene.add(landscape);
  const doors = halls.map((h) => {
    const m = new T.Matrix4().makeRotationY(h.angle).setPosition(h.x, h.y, h.z);
    return new T.Box3(v(-2.65, -0.3, 7.55), v(2.65, 6.2, 8.55)).applyMatrix4(m);
  });
  const sight = new T.Frustum(),
    viewMatrix = new T.Matrix4();

  const p = {
    mounted: true,
    side: 0,
    lift: 0,
    vy: 0,
    x: START,
    z: 0,
    angle: 0,
    speed: 0,
  };
  const keys = new Set();
  let first = false,
    orbit = false,
    camYaw = 0.347,
    camPitch = 0.407,
    boom = 6.9;
  let facing = 0,
    both = false,
    eye = 0.89;
  let yaw = 0.347,
    pitch = 0.407,
    zoom = 6.9,
    drag = false,
    cruise = false,
    auto = false,
    phase = 0,
    gait = 0,
    camHeight = height(p.x, p.z),
    last = 0;
  if (params.get("view") === "inn" || params.get("view") === "hearth") {
    const inside = params.get("view") === "hearth";
    const hall = halls[0];
    p.x = hall.x;
    p.z = hall.z + (inside ? 1.7 : 18.5);
    camHeight = height(p.x, p.z);
    camYaw = yaw = p.angle = 0;
    camPitch = pitch = inside ? 0.105 : -0.054;
    if (inside) {
      p.mounted = false;
      perspective(true);
      camPitch = pitch = -0.104;
    }
  } else if (["arch", "north"].includes(params.get("view"))) {
    const outer = params.get("view") === "arch";
    const gate = passages[outer ? 0 : 1];
    [p.x, p.z] = outer ? ring(2.545) : northTrail(-148);
    camHeight = height(p.x, p.z);
    camYaw = yaw = p.angle = Math.atan2(p.x - gate.x, p.z - gate.z);
    camPitch = pitch = outer ? 0.33 : 0.12;
  } else if (params.get("view") === "mirrorwater") {
    p.x = 97;
    p.z = 16 * Math.sin(p.x / 35);
    camHeight = height(p.x, p.z);
    camYaw = yaw = -0.052;
    camPitch = pitch = 0.29;
  }
  function perspective(enabled) {
    if (first === enabled) return;
    first = enabled;
    pitch = first ? 0.08 : 0.32;
    orbit = false;
    yaw = p.angle;
    if (!first && document.pointerLockElement === canvas)
      document.exitPointerLock();
    camera.fov = first ? 77 : 64;
    camera.updateProjectionMatrix();
  }
  function reset() {
    perspective(false);
    Object.assign(p, { x: START, z: 0, angle: 0, speed: 0 });
    orbit = false;
    facing = 0;
    p.side = 0;
    yaw = 0.347;
    pitch = 0.407;
    zoom = 6.9;
    p.lift = p.vy = 0;
    auto = cruise = false;
    camHeight = height(p.x, p.z);
  }
  function travel(h) {
    reset();
    p.x = h.x + Math.sin(h.angle) * 14;
    p.z = h.z + Math.cos(h.angle) * 14;
    p.angle = yaw = h.angle;
    pitch = 0.215;
    camHeight = height(p.x, p.z);
  }
  const audio = sound(
      assets.score,
      { height, road },
      lament.recordings,
      ambience,
    ),
    ui = hud(audio, reset, travel, lament);
  await loadStage(84, "Gathering the Hollow Watch");
  const rpg = adventure({
    scene,
    camera,
    player: p,
    actor: mount,
    audio,
    ui,
    settings,
    face(angle) {
      if (drag || first) return;
      p.angle = angle;
      if (!orbit && Math.cos(yaw - angle) < 0.72) yaw = angle;
    },
    stopMoving() {
      keys.clear();
      cruise = auto = both = drag = false;
      p.speed = p.side = 0;
    },
    move(x, z) {
      reset();
      if (x === 180 && z === 0) return;
      // Approach along the road so a steep bank cannot block the view.
      const room = interior(x, z);
      const onLakeRoad = x > 72 && x < 170 && Math.abs(z) < 22;
      if (room) p.mounted = false;
      if (onLakeRoad) {
        p.x = x + 2.65;
        p.z = 16 * Math.sin(p.x / 35);
      } else {
        p.x = x + 0.78;
        p.z = z + (room ? 2.4 : 2.7);
      }
      gl.shadowMap.needsUpdate = true;
      camHeight = footing(p.x, p.z);
      pitch = camPitch = room ? 0.21 : onLakeRoad ? 0.57 : 0.46;
      yaw = camYaw = p.angle = Math.atan2(p.x - x, p.z - z) - 0.13;
    },
  });
  await loadStage(92, "Binding the Veilwarden");
  await assets.rider.ready;
  await loadStage(97, "Lighting the lanterns");
  ui.panel.addEventListener("beforetoggle", () => {
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  });
  ui.panel.addEventListener("close", () => keys.clear());
  addEventListener("keydown", (e) => {
    if (e.repeat || ui.panel.open) return;
    keys.add(e.code);
    if (e.code === "KeyB") perspective(!first);
    if (e.code === "KeyC") {
      orbit = false;
      yaw = p.angle;
      pitch = 0.325;
    }
    if (e.code === "KeyX" && !p.lift) p.mounted = !p.mounted;
    if (e.code === "Space") {
      e.preventDefault();
      leap(p);
    }
    if (e.code === "KeyQ") {
      cruise = !cruise;
      auto = false;
    }
    if (e.code === "KeyR") {
      orbit = cruise = false;
      if (
        !auto &&
        Math.abs(Math.hypot(p.x, p.z) - radius(Math.atan2(p.z, p.x))) > 3
      ) {
        const a = Math.atan2(p.z, p.x);
        p.x = radius(a) * Math.cos(a);
        p.z = radius(a) * Math.sin(a);
        camHeight = height(p.x, p.z);
        p.lift = p.vy = 0;
      }
      auto = !auto;
    }
    if (["KeyS", "KeyW", "ArrowUp", "ArrowDown"].includes(e.code))
      auto = cruise = false;
    if (e.code === "Home") reset();
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => {
    keys.clear();
    both = false;
    drag = false;
    auto = cruise = false;
  });
  const gesture = mouseGesture();
  function clearMouse() {
    gesture.clear();
    drag = both = false;
  }
  function lock() {
    if (!document.pointerLockElement) {
      try {
        canvas.requestPointerLock?.()?.catch(() => {});
      } catch {}
    }
  }
  function buttons(e) {
    both = (e.buttons & 3) === 3;
    drag = e.buttons & 2 ? 2 : e.buttons & 1 ? 1 : false;
    if (both) {
      auto = orbit = cruise = false;
      p.angle = yaw;
    }
  }
  addEventListener("blur", clearMouse);
  ui.panel.addEventListener("beforetoggle", clearMouse);
  rpg.book.addEventListener("beforetoggle", clearMouse);
  document.addEventListener("pointerlockchange", () => {
    document.body.classList.toggle("locked", !!document.pointerLockElement);
    if (!document.pointerLockElement) clearMouse();
    else if (!first && !drag) document.exitPointerLock();
  });
  const onField = (e) => e.target === canvas || e.target.closest?.(".nametag");
  addEventListener("contextmenu", (e) => {
    if (onField(e) || drag) e.preventDefault();
  });
  addEventListener("mousedown", (e) => {
    if (
      (!onField(e) && !drag) ||
      e.button === 1 ||
      ui.panel.open ||
      rpg.book.open
    )
      return;
    e.preventDefault();
    buttons(e);
    if (gesture.down(e)) lock();
  });
  addEventListener("mouseup", (e) => {
    if (!drag) return;
    buttons(e);
    const click = gesture.up(e);
    const locked = document.pointerLockElement === canvas;
    if (!first && !drag && locked) document.exitPointerLock();
    if (click && !ui.panel.open && !rpg.book.open) {
      const entity = locked
        ? rpg.pick(innerWidth / 2, innerHeight / 2)
        : rpg.pick(click.x, click.y, click.element);
      rpg.click(entity, click.button === 2);
      if (first && !locked && !rpg.book.open) lock();
    }
  });
  addEventListener("mousemove", (e) => {
    const aiming = first && document.pointerLockElement === canvas;
    if (!drag && !aiming) {
      if (e.target === canvas)
        canvas.style.cursor = rpg.pick(e.clientX, e.clientY) ? "pointer" : "";
      return;
    }
    if (drag && !(e.buttons & 3)) clearMouse();
    if (!aiming && !gesture.move(e)) return;
    if (drag && !document.pointerLockElement) lock();
    yaw -= (e.movementX * 0.00355 * settings.sensitivity) / 100;
    orbit = drag === 1 && !aiming;
    if (drag === 2 || aiming) {
      auto = false;
      p.angle = yaw;
    }
    pitch = clamp(
      pitch + (e.movementY * 0.0034 * settings.sensitivity) / 100,
      -1.49,
      1.49,
    );
  });
  canvas.onwheel = (e) => {
    e.preventDefault();
    if (first) {
      if (e.deltaY > 0) {
        perspective(false);
        zoom = 2.7;
      }
      return;
    }
    zoom = clamp(zoom + e.deltaY * 0.006, 1.24, 26);
    if (zoom <= 1.24 && e.deltaY < 0) perspective(true);
  };
  const held = (...codes) => Number(codes.some((k) => keys.has(k)));
  const stats = document.createElement("output");
  stats.style =
    "position:fixed;left:14px;top:144px;background:#0b1124c0;padding:6px 10px;font:13px monospace";
  stats.hidden = !profile;
  let photo = false;
  const intervals = [];
  let previous = 0;
  document.body.append(stats);
  let cameraRange = zoom;
  let samples = 0,
    stamp = 0,
    distance = 0;
  addEventListener("keydown", (e) => {
    if (e.code === "KeyP") stats.hidden = !stats.hidden;
    if (e.code === "KeyJ" && !e.repeat && !ui.panel.open) photo = true;
  });
  function frame(ms) {
    if (
      !stats.hidden &&
      previous &&
      ms - previous < 500 &&
      intervals.length < 150
    )
      intervals.push(ms - previous);
    previous = ms;
    const dt = clamp((ms - last) / 1000, 0.001, 0.09);
    last = ms;
    if (ui.panel.open || rpg.book.open) {
      keys.clear();
      previous = 0;
      last = ms;
      requestAnimationFrame(frame);
      return;
    }
    time.value += dt;
    advance(climate, dt, time.value);
    let landed = false;
    const turn = held("ArrowLeft") - held("ArrowRight"),
      side = held("KeyD") - held("KeyA");
    if (turn || side) auto = false;
    const forward = auto
      ? follow(p, dt)
      : cruise || both
        ? 1
        : held("KeyW", "ArrowUp") - 0.54 * held("KeyS", "ArrowDown");
    p.running = !!(forward || side);
    const pace =
      (p.mounted ? MOUNT : RUN) * (held("ShiftLeft", "ShiftRight") ? 0.5 : 1);
    let moved = 0;
    for (let i = 0; i < 4; i++) {
      if (gravity(p, dt / 4)) landed = true;
      const airborne = p.lift > 0;
      moved += ride(p, dt / 4, forward, turn, pace, objects, side);
      if (airborne && !p.lift) landed = true;
    }
    const lift = (p.lift || 0) / METRES,
      y = footing(p.x, p.z),
      aim =
        Math.abs(p.side) > 0.05 ? -Math.atan2(p.side, Math.abs(p.speed)) : 0;
    facing += (aim - facing) * (1 - Math.exp(-dt * 17));
    const sin = Math.sin(p.angle + facing),
      cos = Math.cos(p.angle + facing);
    const slope = Math.atan2(
      footing(p.x - 0.48 * sin, p.z - 0.48 * cos) -
        footing(p.x + 0.48 * sin, p.z + 0.48 * cos),
      0.96,
    );
    phase += (moved * TAU) / (p.mounted ? 6.45 : 3.48);
    gait +=
      (Math.min(1, moved / (dt * (p.mounted ? 11 : 6.9))) - gait) *
      (1 - Math.exp(-dt * 12));
    advanceField(time.value, dt, climate.storm.value, p, facing, moved / dt);
    const room = interior(p.x, p.z);
    mount.root.position.set(p.x, y + lift + (room ? 0.11 : 0), p.z);
    mount.root.rotation.set(
      p.mounted
        ? clamp(slope, -0.66, 0.66) * (1 - Math.min(1, lift * 2)) +
            Math.min(0.65, lift) * clamp(p.vy, -9, 9) * 0.064
        : 0,
      p.angle + facing,
      0,
      "YXZ",
    );
    mount.update(
      time.value,
      phase,
      gait,
      turn,
      lift,
      landed,
      dt,
      p.mounted,
      facing,
      p.speed,
    );
    buildings(mount.root.position, time.value);
    ruins(mount.root.position, time.value);
    details(p, time.value);
    time.focus(p);
    const lite =
      settings.quality === "low" ||
      (!profile && settings.quality === "auto" && density < 0.94);
    trees(p.x, p.z, lite);
    lighting(mount.root.position, lite);
    // Keep moving shadows responsive and reuse the maps between idle poses.
    gl.shadowMap.autoUpdate = !lite;
    if (
      lite &&
      (moved > 0 ||
        p.lift ||
        Math.floor(time.value * 9) !== Math.floor((time.value - dt) * 9))
    )
      gl.shadowMap.needsUpdate = true;
    if (!drag && !orbit && (turn || forward || side))
      yaw +=
        Math.atan2(Math.sin(p.angle - yaw), Math.cos(p.angle - yaw)) *
        (1 - Math.exp(-11 * dt));
    camYaw +=
      Math.atan2(Math.sin(yaw - camYaw), Math.cos(yaw - camYaw)) *
      (1 - Math.exp(-dt * 36));
    camPitch += (pitch - camPitch) * (1 - Math.exp(-dt * 32));
    camHeight +=
      (y + lift - Math.min(0.4, lift * 0.6) - camHeight) *
      (1 - Math.exp(-dt * 13));
    eye += ((p.mounted ? 0.89 : 0.54) - eye) * (1 - Math.exp(-dt * 10));
    const target = v(p.x, camHeight + eye, p.z),
      direction = v(
        Math.sin(camYaw) * Math.cos(camPitch),
        Math.sin(camPitch),
        Math.cos(camYaw) * Math.cos(camPitch),
      );
    cameraRange +=
      ((room
        ? Math.min(zoom, p.mounted ? 3.1 : 2.35)
        : p.mounted
          ? zoom
          : zoom * 0.71) -
        cameraRange) *
      (1 - Math.exp(-dt * 7));
    // Compress the boom below eye level while preserving the requested view angle.
    let dist =
      camPitch < 0
        ? Math.min(cameraRange, (eye - 0.18) / -direction.y)
        : cameraRange;
    for (let s = 0.68; s < dist; s += 0.14) {
      const x = p.x + direction.x * s,
        z = p.z + direction.z * s;
      if (
        height(x, z) + 0.165 > target.y + direction.y * s ||
        objects
          .near(x, z)
          .some(
            (o) =>
              Math.hypot(o.x - x, o.z - z) < o.r - 0.21 &&
              o.top / METRES + height(x, z) > target.y + direction.y * s,
          )
      ) {
        dist = Math.max(0.79, s - 0.08);
        break;
      }
    }
    if (!first) dist = trees.clearance(target, direction, dist);
    boom = Math.min(dist, boom + (dist - boom) * (1 - Math.exp(-dt * 6)));
    camera.position.copy(target).addScaledVector(direction, boom);
    camera.position.y = Math.max(
      Math.max(0, height(camera.position.x, camera.position.z)) + 0.16,
      camera.position.y,
    );
    const angle = clamp(
      camPitch - 0.165 * Math.min(1, boom / 4) * Math.cos(camPitch),
      -1.52,
      1.52,
    );
    camera.rotation.set(-angle, camYaw, 0, "YXZ");
    mount.root.visible = first ? p.mounted : boom > (p.mounted ? 0.95 : 0.57);
    mount.rider.visible = !first;
    if (first) {
      const bob = Math.sin(phase * (p.mounted ? 1 : 2)) * gait * 0.014;
      camera.position.set(
        p.x,
        y + eye + (p.mounted ? 0.139 : 0.113) + lift + bob + (room ? 0.11 : 0),
        p.z,
      );
      camera.rotation.set(-camPitch, camYaw, 0, "YXZ");
    }
    document.body.classList.toggle("first", first);

    distance += moved;
    samples++;
    if (ms - stamp >= 1000) {
      if (
        settings.quality === "auto" &&
        !profile &&
        stamp > 0 &&
        ms - stamp < 1600
      ) {
        const fps = (samples * 1000) / (ms - stamp);
        const scale = clamp(
          density + (fps < 38 ? -0.09 : fps > 57 ? 0.035 : 0),
          0.74,
          Math.max(0.74, Math.min(devicePixelRatio, 1.28)),
        );
        if (scale !== density) {
          density = scale;
          resize();
        }
      }
      stats.textContent =
        Math.round((samples * 1000) / (ms - stamp)) +
        " fps · " +
        ((distance * 1000) / (ms - stamp)).toFixed(1) +
        " m/s";
      if (!stats.hidden && intervals.length) {
        const sorted = intervals.slice().sort((a, b) => a - b);
        const pct = (q) => sorted[Math.floor(sorted.length * q)].toFixed(1);
        stats.textContent +=
          " · " +
          pct(0.5) +
          "/" +
          pct(0.95) +
          " ms p50/p95 · " +
          gl.info.render.calls +
          " calls · " +
          (gl.info.render.triangles / 1e6).toFixed(2) +
          "M tris · " +
          canvas.width +
          "×" +
          canvas.height;
      }
      intervals.length = 0;
      samples = 0;
      distance = 0;
      stamp = ms;
    }
    audio.update(
      p,
      phase,
      lift ? 0 : gait,
      climate,
      room,
      landed,
      shelterAt(p.x, p.z),
    );
    trail(p, dt, moved, landed, camera);
    weather(camera.position, time.value);
    rpg.update(time.value, dt, climate);
    ui.draw(
      p,
      camYaw,
      location(p.x, p.z),
      auto,
      pace < (p.mounted ? MOUNT : RUN),
      cruise,
    );
    // A closed wall fully occludes the landscape when the doorway is out of view.
    landscape.visible = true;
    if (
      room &&
      interior(camera.position.x, camera.position.z) === room &&
      camera.position.y < room.y + 6.25
    ) {
      camera.updateMatrixWorld();
      sight.setFromProjectionMatrix(
        viewMatrix.multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse,
        ),
      );
      landscape.visible = sight.intersectsBox(doors[halls.indexOf(room)]);
    }
    gl.info.reset();
    gl.render(scene, camera);
    if (photo) {
      photo = false;
      canvas.toBlob((blob) => {
        if (!blob) return;
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download =
          "Shardverse-" +
          (room?.name ?? location(p.x, p.z)).replaceAll(" ", "-") +
          "-" +
          Date.now() +
          ".png";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      });
    }
    const loading = document.getElementById("loading");
    if (
      loading &&
      !loading.classList.contains("ready") &&
      loading.getAttribute("role") !== "alert"
    ) {
      loading.querySelector("progress").value = 100;
      loading.classList.add("ready");
      setTimeout(() => loading.remove(), 650);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
enter().catch((err) => {
  console.error(err);
  window.startupFailure(
    "Ashenvale could not load. Check WebGL 2 and reload the game.",
  );
});
