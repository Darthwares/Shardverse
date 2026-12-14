import "./studio.css";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { assets } from "./assets/index.js";
import { newHero } from "./rpg/adventure.js";
import { actors } from "./stag.js";
import { batch, group, mesh, paint, unlit, v, glow } from "./art.js";
import { advanceField } from "./field.js";
import { meadow, wildflowers } from "./understory.js";
import { sound } from "./sound.js";
import { TAU, random } from "./math.js";

const $ = (id) => document.getElementById(id);
const canvas = $("stage"),
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(35, 1, 0.025, 70),
  controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 1.2;
controls.maxDistance = 17;
controls.maxPolarAngle = 1.56;
const sun = new T.DirectionalLight(0xffeedc, 2.5),
  rim = new T.DirectionalLight(0x85eeff, 3);
sun.position.set(4, 7, -4);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.normalBias = 0.012;
sun.shadow.bias = -0.00025;
rim.position.set(-3, 3, 4);
scene.add(new T.HemisphereLight(0xe4f0ff, 0xe4b2ff, 1.55), sun, rim);

const gold = paint(0xd59a51, { metalness: 0.34 }),
  cyan = unlit(0x8bf2e4);
function ring(radius, y, thick, mat) {
  mesh(
    scene,
    new T.TorusGeometry(radius, thick, 8, 128),
    mat,
    0,
    y,
    0,
  ).rotation.x = -Math.PI / 2;
}
mesh(
  scene,
  new T.CylinderGeometry(2.3, 2.24, 0.18, 128),
  paint(0x2c3049),
  0,
  -0.095,
  0,
);
ring(2.29, -0.014, 0.018, gold);
ring(2.264, -0.13, 0.012, cyan);
ring(2.09, 0.002, 0.006, gold);
for (let i = 0; i < 12; i++) {
  const a = (i * TAU) / 12;
  const gem = mesh(
    scene,
    new T.OctahedronGeometry(0.066),
    cyan,
    2.18 * Math.sin(a),
    0,
    2.18 * Math.cos(a),
  );
  gem.scale.set(1.4, 0.32, 1);
  gem.rotation.y = a;
}
const specks = group(scene),
  rand = random(17);
for (let i = 0; i < 64; i++)
  glow(
    specks,
    i % 2 ? 0xffda81 : 0x75f4ff,
    rand() * 9 - 4.5,
    rand() * 6 - 1,
    rand() * 9 - 4.5,
    0.045 + rand() * 0.074,
    0.65,
  );

const climate = {
  snow: { value: 0 },
  storm: { value: 0 },
  autumn: { value: 0 },
  seasonIndex: { value: 0 },
  day: 1,
};
const ground = {
  height: () => 2,
  road: () => 9,
  shore: () => 99,
  clearing: () => true,
};
const observer = { x: 0, z: 0, angle: 0 };
const stage = group(scene);
// A deep link may select a visitor or prop before the first actor preview.
stage.visible = false;
const { mount, rider } = assets.load(
  { mount: "actors/moonstag@1", rider: "actors/wayfarer@1" },
  {},
);
rider.dress(newHero());
const helpers = [mount, rider].map((actor) => {
  const helper = new T.SkeletonHelper(actor.root);
  helper.material.depthTest = false;
  helper.material.transparent = true;
  helper.renderOrder = 999;
  scene.add(helper);
  return helper;
});
const avatar = actors(stage, mount, rider, { interior: () => true });
let mode = "idle",
  phase = 0,
  elapsed = 0,
  gait = 0,
  lift = 0,
  rig = false,
  playing = false,
  preview;
function actorPreview(mounted) {
  const pair = mounted ? [mount, rider] : [rider];
  return {
    root: stage,
    actor: true,
    mounted,
    center: mounted ? 1.48 : 1.01,
    distance: mounted ? 8.15 : 5.5,
    meta:
      pair.reduce((n, a) => n + a.skeleton.bones.length, 0) +
      " bones  ·  " +
      pair.reduce((n, a) => n + a.skins.length, 0) +
      " skinned meshes",
    tick(t, dt) {
      elapsed += dt;
      const cycle = elapsed % 2.25;
      const height =
        mode === "jump"
          ? Math.max(0, 4 * cycle * (1 - cycle)) * (mounted ? 0.96 : 0.72)
          : 0;
      gait = T.MathUtils.damp(
        gait,
        mode === "idle" ? 0 : mode === "stride" ? 0.48 : 1,
        9,
        dt,
      );
      phase += dt * TAU * (0.8 + gait * 1.24);
      avatar.root.position.y = height;
      avatar.update(
        t,
        phase,
        gait,
        0,
        height,
        lift > 0 && height === 0,
        dt,
        mounted,
        0,
        gait * 10,
      );
      lift = height;
    },
  };
}
function scorePreview(root, score) {
  const audio = sound(score, ground);
  const pipes = Array.from({ length: 31 }, (_, i) => {
    const x = (i - 15) * 0.107;
    return mesh(
      root,
      new T.CylinderGeometry(0.026, 0.031, 1, 8),
      i % 3 ? gold : cyan,
      x,
      1.2,
      0.35 * Math.cos(x * 2),
    );
  });
  return {
    meta: score.bars + " bars  ·  6 minutes  ·  Web Audio",
    toggle() {
      playing = !playing;
      audio.volume("forest", 0);
      audio.select(playing ? "instrumental" : "off");
      $("play").textContent = playing ? "Pause score" : "Play score";
    },
    tick(t) {
      if (playing) audio.update(observer, 0, 0, climate, null, false);
      pipes.forEach(
        (pipe, i) =>
          (pipe.scale.y =
            0.28 +
            (1.88 - 0.11 * Math.abs(i - 15)) *
              (0.72 + 0.28 * Math.cos((playing ? t * 4 : 0) + i * 1.35))),
      );
    },
  };
}
function previewFor(id) {
  if (id === "actors/moonstag@1" || id === "actors/wayfarer@1")
    return actorPreview(id === "actors/moonstag@1");
  const root = group(scene),
    context = {
      ...ground,
      climate,
      scene: root,
      objects: { add() {} },
      halls: [{ x: 0, y: 0, z: 0, angle: 0 }],
    };
  const { item } = assets.load({ item: id }, context);
  const result = { root, center: 1.18, distance: 7.5 };
  if (id === "actors/warden@1") {
    item.dress(newHero());
    root.add(item.root);
    result.center = 0.95;
    result.distance = 4.2;
    result.actor = true;
    result.meta = "Veilwarden · 65 joints · 20 animation clips";
    item.ready.then(() => {
      result.helper = new T.SkeletonHelper(item.root);
      result.helper.material.depthTest = false;
      result.helper.renderOrder = 999;
      root.add(result.helper);
    });
    result.tick = (t, dt) => {
      elapsed += dt;
      const cycle = elapsed % 2.25;
      const airborne =
        mode === "jump" ? Math.max(0, 4 * cycle * (1 - cycle)) : 0;
      item.root.position.y = airborne * 0.72;
      item.update({
        t,
        dt,
        air: airborne,
        f: mode === "idle" ? 0 : mode === "stride" ? 0.48 : 1,
        look: Math.sin(t) * 0.2,
      });
      if (result.helper) result.helper.visible = rig;
    };
    return result;
  }
  if (id.startsWith("visitors/")) {
    root.add(item.root);
    root.scale.setScalar(2.4 / item.height);
    result.front = true;
    result.distance = /bat|dragon|bird|koi/.test(id) ? 9.5 : 7;
    result.tick = (_, dt) => item.tick(dt, true);
    return result;
  }
  switch (id) {
    case "forest/elders@1": {
      const [wood, leaves] = item.types[0];
      batch(root, wood, item.wood, [[0, 0, 0, 1, 1, 1, 0]]);
      batch(root, leaves, item.crowns, [[0, 0, 0, 1, 1, 1, 0, 0xa264d4]]);
      root.scale.setScalar(0.115);
      result.center = 1.41;
      result.distance = 8.6;
      break;
    }
    case "forest/glades@1": {
      const small = [];
      for (let i = 0; i < 112; i++) {
        const a = i * 2.4,
          d = Math.sqrt(i) * 0.32,
          x = d * Math.cos(a),
          z = d * Math.sin(a);
        meadow(small, x, 2, z, 1.64 - 0.26 * d, rand(), 1, a);
        if (i % 3 === 0) wildflowers(small, x, 2, z, 2 - 0.36 * d, a, rand());
      }
      item(root, root, 0, 0, small);
      root.scale.setScalar(0.51);
      root.position.y = -1.02;
      root.traverse((obj) => {
        if (obj.material?.color) obj.material.color.multiplyScalar(0.45);
      });
      result.center = 0.64;
      result.distance = 6.9;
      break;
    }
    case "terrain/slate@1":
      batch(root, item.geo, item.mat, [
        [0, 0.68, 0, 1.33, 1.31, 1.17, 0.4, 0x706581],
        [-1.21, 0.29, -0.54, 0.71, 0.56, 0.75, -0.34, 0x866778],
        [0.96, 0.16, -1.03, 0.61, 0.39, 0.66, 0, 0x65657b],
      ]);
      result.center = 0.95;
      break;
    case "terrain/brushes@1":
      mesh(root, new T.BoxGeometry(2.92, 2.92, 0.05), gold, 0, 1.48, 0);
      mesh(
        root,
        new T.PlaneGeometry(2.84, 2.84),
        new T.MeshBasicMaterial({ map: item }),
        0,
        1.48,
        0.029,
      );
      result.front = true;
      result.center = 1.5;
      break;
    case "effects/hearth@1": {
      root.add(item.root);
      const firelight = new T.PointLight(0xff843a, 6, 4);
      firelight.position.set(0, 0.84, 0.66);
      root.add(firelight);
      result.tick = (t) => {
        firelight.intensity = 7 * item.update(t);
      };
      result.front = true;
      result.center = 0.79;
      result.distance = 4.73;
      break;
    }
    case "buildings/timber@1": {
      const update = item();
      root.scale.setScalar(0.16);
      result.front = true;
      result.tick = (t) => update(camera.position, t);
      break;
    }
    case "music/chamber@1":
      Object.assign(result, scorePreview(root, item));
      break;
    default:
      {
        const model = item.root ?? item;
        if (!model.isObject3D) {
          result.meta = "Add a preview in src/studio.js for this asset type.";
          break;
        }
        // Auto-frame standalone props without changing their in-game scale.
        root.add(model);
        const bounds = new T.Box3().setFromObject(model);
        if (bounds.isEmpty()) break;
        const center = bounds.getCenter(v()),
          size = bounds.getSize(v());
        const scale = 3 / Math.max(0.001, size.x, size.y, size.z);
        root.scale.setScalar(scale);
        root.position
          .set(-center.x, -bounds.min.y, -center.z)
          .multiplyScalar(scale);
        result.center = Math.max(0.58, size.y * scale * 0.5);
      }
      break;
  }
  return result;
}

const cache = new Map(),
  buttons = new Map(),
  catalog = assets
    .list()
    .sort((a, b) => a.id.split("/")[0].localeCompare(b.id.split("/")[0]));
let last;
for (const entry of catalog) {
  const category = entry.id.split("/")[0];
  if (category !== last) {
    const h = document.createElement("h3");
    h.textContent = category;
    $("catalogue").append(h);
    last = category;
  }
  const b = document.createElement("button");
  b.textContent = entry.title;
  b.onclick = () => (location.hash = entry.id);
  buttons.set(entry.id, b);
  $("catalogue").append(b);
}
function reset() {
  const { center, distance, front } = preview;
  controls.target.set(
    0,
    center + (preview.actor && mode === "jump" ? 0.43 : 0),
    0,
  );
  camera.position
    .set(...(front ? [0.365, 0.21, 1] : [1, 0.26, -0.62]))
    .setLength(
      distance *
        (preview.actor && mode === "jump" ? 1.24 : 1) *
        Math.max(1, 0.97 / camera.aspect),
    )
    .add(controls.target);
  controls.maxDistance = Math.max(17, camera.position.length() * 1.5);
  controls.update();
}
function select() {
  const entry =
    catalog.find((item) => item.id === location.hash.slice(1)) || catalog[0];
  if (playing) preview.toggle();
  if (preview) preview.root.visible = false;
  if (!cache.has(entry.id)) cache.set(entry.id, previewFor(entry.id));
  preview = cache.get(entry.id);
  preview.root.visible = true;
  for (const [id, button] of buttons)
    button.setAttribute("aria-pressed", id === entry.id);
  $("title").textContent = entry.title;
  $("category").textContent = entry.id.split("/")[0] + "  /  " + entry.author;
  $("key").textContent = entry.id;
  $("meta").textContent = preview.meta || entry.usage;
  $("motion").hidden = !preview.actor;
  $("play").hidden = !preview.toggle;
  $("copy").textContent = "Copy ID";
  reset();
}
$("play").onclick = () => preview.toggle();
$("reset").onclick = reset;
$("rig").onclick = () => $("rig").setAttribute("aria-pressed", (rig = !rig));
const motions = document.querySelectorAll("[data-mode]");
for (const button of motions)
  button.onclick = () => {
    elapsed = 0;
    const reframe = mode === "jump" || button.dataset.mode === "jump";
    mode = button.dataset.mode;
    if (preview?.actor && reframe) reset();
    for (const b of motions) b.setAttribute("aria-pressed", b === button);
  };
motions[0].click();
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("key").textContent);
    $("copy").textContent = "Copied";
  } catch {
    getSelection().selectAllChildren($("key"));
    $("copy").textContent = "ID selected";
  }
};
addEventListener("hashchange", select);
select();
new ResizeObserver(() => {
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  camera.updateProjectionMatrix();
  reset();
}).observe(canvas);
const clock = new T.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(0.06, clock.getDelta()),
    t = clock.elapsedTime;
  advanceField(t, dt, 0, observer);
  specks.rotation.y = t * 0.045;
  preview.tick?.(t, dt);
  helpers[0].visible = rig && !!preview.mounted;
  helpers[1].visible = rig && preview.root === stage;
  controls.update();
  renderer.render(scene, camera);
});
