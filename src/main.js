import * as T from "three";
import { landmarks } from "./ruins.js";
import { hud } from "./hud.js";
import { sound } from "./sound.js";
import {
  METRES,
  location,
  follow,
  radius,
  height,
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
import { stag } from "./stag.js";
import { v } from "./art.js";
const canvas = document.querySelector("#world");
const gl = new T.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance",
});
gl.shadowMap.enabled = true;
gl.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(57, 1, 0.07, 200);
function resize() {
  gl.setPixelRatio(Math.min(1.6, devicePixelRatio, 2160 / innerWidth));
  gl.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
resize();
addEventListener("resize", resize);
const objects = new Obstacles(),
  time = ground(scene),
  lighting = sky(scene, objects, time),
  trees = forest(scene, objects, time),
  mount = stag(scene),
  ruins = landmarks(scene, objects);
mount.root.scale.setScalar(1 / METRES);
const p = { x: START, z: 0, angle: 0, speed: 0 };
const keys = new Set();
let yaw = 0.158,
  pitch = 0.213,
  zoom = 7.6,
  drag = false,
  auto = false,
  phase = 0,
  gait = 0,
  camHeight = height(p.x, p.z),
  last = 0;
function reset() {
  Object.assign(p, { x: START, z: 0, angle: 0, speed: 0 });
  yaw = 0.158;
  pitch = 0.213;
  zoom = 7.6;
  auto = false;
  camHeight = height(p.x, p.z);
}
const audio = sound(),
  ui = hud(audio, reset);
ui.panel.addEventListener("close", () => keys.clear());
addEventListener("keydown", (e) => {
  if (e.repeat || ui.panel.open) return;
  keys.add(e.code);
  if (e.code === "KeyR") {
    if (
      !auto &&
      Math.abs(Math.hypot(p.x, p.z) - radius(Math.atan2(p.z, p.x))) > 3
    ) {
      const a = Math.atan2(p.z, p.x);
      p.x = radius(a) * Math.cos(a);
      p.z = radius(a) * Math.sin(a);
      camHeight = height(p.x, p.z);
    }
    auto = !auto;
  }
  if (["KeyS", "KeyW", "ArrowUp", "ArrowDown"].includes(e.code)) auto = false;
  if (e.code === "Home") reset();
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", () => {
  keys.clear();
  drag = false;
  auto = false;
});
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = e.button === 2 ? 2 : 1;
};
canvas.onlostpointercapture = () => (drag = false);
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointermove = (e) => {
  if (!drag) return;
  yaw -= e.movementX * 0.005;
  if (drag === 2) {
    auto = false;
    p.angle = yaw;
  }
  pitch = clamp(pitch + e.movementY * 0.004, -0.1, 1.13);
};
canvas.onwheel = (e) => (zoom = clamp(zoom + e.deltaY * 0.006, 2.4, 20));
const held = (...codes) => Number(codes.some((k) => keys.has(k)));
const stats = document.createElement("output");
stats.style =
  "position:fixed;left:14px;top:110px;background:#0b1124c0;padding:6px 10px;font:13px monospace";
stats.hidden = true;
document.body.append(stats);
let samples = 0,
  stamp = 0,
  distance = 0;
addEventListener("keydown", (e) => {
  if (e.code === "KeyP") stats.hidden = !stats.hidden;
});
function frame(ms) {
  const dt = clamp((ms - last) / 1000, 0.001, 0.09);
  last = ms;
  if (ui.panel.open) {
    keys.clear();
    last = ms;
    requestAnimationFrame(frame);
    return;
  }
  time.value += dt;
  const turn = held("KeyA", "ArrowLeft") - held("KeyD", "ArrowRight");
  if (turn) auto = false;
  const forward = auto
    ? follow(p, dt)
    : held("KeyW", "ArrowUp") - 0.54 * held("KeyS", "ArrowDown");
  const pace = held("ShiftLeft", "ShiftRight") ? RUN : MOUNT;
  let moved = 0;
  for (let i = 0; i < 4; i++)
    moved += ride(p, dt / 4, forward, turn, pace, objects);
  const y = height(p.x, p.z),
    sin = Math.sin(p.angle),
    cos = Math.cos(p.angle);
  const slope = Math.atan2(
    height(p.x - 0.48 * sin, p.z - 0.48 * cos) -
      height(p.x + 0.48 * sin, p.z + 0.48 * cos),
    0.96,
  );
  phase += (moved * TAU) / 6.45;
  gait += (Math.min(1, moved / (dt * 11)) - gait) * (1 - Math.exp(-dt * 12));
  mount.root.position.set(p.x, y, p.z);
  mount.root.rotation.set(slope, p.angle, 0, "YXZ");
  mount.update(time.value, phase, gait, turn);
  ruins(mount.root.position, time.value);
  trees(p.x, p.z);
  lighting(mount.root.position);
  if (!drag && (turn || forward))
    yaw +=
      Math.atan2(Math.sin(p.angle - yaw), Math.cos(p.angle - yaw)) *
      (1 - Math.exp(-7 * dt));
  camHeight += (y - camHeight) * (1 - Math.exp(-dt * 13));
  const target = v(p.x, camHeight + 1.32, p.z),
    direction = v(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch),
    );
  let dist = zoom;
  for (let s = 1.5; s < zoom; s += 0.33) {
    const x = p.x + direction.x * s,
      z = p.z + direction.z * s;
    if (
      objects.near(x, z).some((o) => Math.hypot(o.x - x, o.z - z) < o.r - 0.22)
    ) {
      dist = Math.max(3.6, s);
      break;
    }
  }
  camera.position.copy(target).addScaledVector(direction, dist);
  camera.position.y = Math.max(
    height(camera.position.x, camera.position.z) + 0.6,
    camera.position.y,
  );
  const offset = dist * 0.16 - 0.3;
  camera.lookAt(
    target.clone().add(v(-Math.sin(yaw) * 2.5, offset, -Math.cos(yaw) * 2.5)),
  );
  distance += moved;
  samples++;
  if (ms - stamp >= 1000) {
    stats.textContent =
      Math.round((samples * 1000) / (ms - stamp)) +
      " fps · " +
      ((distance * 1000) / (ms - stamp)).toFixed(1) +
      " m/s";
    samples = 0;
    distance = 0;
    stamp = ms;
  }
  audio.update(p, phase, gait);
  ui.draw(p, yaw, location(p.x, p.z), auto, pace === RUN);
  gl.render(scene, camera);
  document.getElementById("loading")?.remove();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
