import * as T from "three";
import { height, footing, METRES } from "../world.js";
import { group, mesh, paint, unlit, haze, glow } from "../art.js";
import { visitor } from "../assets/visitors.js";
import { wayfarer } from "../assets/wayfarer.js";
import { animals, glass, storyCast, classes, speakers } from "./library.js";
import { dist, newHero } from "./adventure.js";
import { spells } from "./spells.js";

export function idlePose(rig, t, look = 0) {
  rig.update({
    t,
    phase: 0,
    f: 0,
    turn: 0,
    air: 0,
    look,
    pat: 0,
    compress: 0,
    gesture: () => 0,
    mounted: false,
    strafe: 0,
    groundOffset: () => 0,
    yaw: 0,
    reverse: 1,
  });
}
const portraits = [
  [0, 0, 2, 0, 2, 3],
  [2, 1, 0, 2, 1, 2],
  [0, 2, 2, 1, 0, 4],
  [4, 3, 1, 0, 2, 1],
];
export function elf(index) {
  const rig = wayfarer();
  const [hair, skin, cut, job, eyes, tier] = portraits[index];
  rig.dress({
    ...newHero(),
    hair,
    skin,
    cut,
    job,
    eyes,
    gear: [tier, tier, tier, tier, tier, tier],
  });
  return rig;
}
export function realm(scene, game, labels, interact, select) {
  const list = [],
    h = game.hero,
    c = game.combat;
  const plane = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const shadow = new T.MeshBasicMaterial({
    color: 0x07081e,
    transparent: true,
    map: haze(),
    opacity: 0.88,
    depthWrite: false,
  });
  const effects = spells(scene);
  function entity(x, z, name, kind, id, model) {
    const root = group(scene, x, footing(x, z), z);
    const tag = document.createElement("button");
    tag.className = "nametag " + kind;
    tag.hidden = true;
    labels.append(tag);
    const e = {
      x,
      z,
      name,
      root,
      kind,
      id,
      tag,
      home: { x, z },
      tall: 1.04,
      screen: new T.Vector3(),
      model,
    };
    tag.onclick = () => (kind === "foe" ? select(e.enemy) : interact(e));
    const shade = mesh(root, plane, shadow, 0, 0.032, 0);
    shade.castShadow = false;
    shade.scale.setScalar(1.32);
    list.push(e);
    return e;
  }
  for (const [i, [id, x, z, model]] of storyCast.entries()) {
    const e = entity(x, z, speakers[id][0], "speaker", id, model);
    e.index = i;
    if (!model) {
      e.rig = elf(i);
      e.rig.root.scale.setScalar(1.18 / METRES);
      e.root.add(e.rig.root);
      e.tall = 1.2;
    }
  }
  for (const [id, x, z] of animals)
    entity(x, z, id[0].toUpperCase() + id.slice(1), "wild", id, id);
  for (const enemy of game.enemies) {
    const e = entity(enemy.x, enemy.z, enemy.name, "foe", enemy.i, enemy.model);
    e.enemy = enemy;
    if (e.id === 3 || e.id === 4) e.tall = e.id === 3 ? 2.4 : 4.3;
    e.circle = effects.ring(0xfb617a);
    e.warning = effects.ring(e.id === 4 ? 0xff6b24 : 0xe337ff);
    e.gloom = glow(e.root, 0xaf3fff, 0, e.tall * 0.4, 0, e.tall * 2, 0.29);
  }
  const crystal = new T.OctahedronGeometry(0.24);
  for (const [i, [x, z]] of glass.entries()) {
    const e = entity(x, z, "Bell glass", "glass", i);
    e.gem = mesh(e.root, crystal, unlit(0xb3fdff), 0, 0.5, 0);
    e.gem.scale.y = 1.9;
    glow(e.root, 0x46faff, 0, 0.5, 0, 2.3, 0.9);
  }
  const bell = group(scene, 96, height(96, 4) + 2.3, 4);
  const brass = paint(0xf7bc63, {
    metalness: 0.45,
    roughness: 0.33,
    side: T.DoubleSide,
  });
  mesh(
    bell,
    new T.LatheGeometry(
      [
        [0, 0.64],
        [0.24, 0.58],
        [0.38, 0.38],
        [0.47, -0.26],
        [0.68, -0.47],
        [0.66, -0.53],
        [0.45, -0.5],
      ].map((p) => new T.Vector2(...p)),
      36,
    ),
    brass,
  );
  mesh(bell, new T.SphereGeometry(0.14), brass, 0, -0.51, 0);
  glow(bell, 0xffd389, 0, -0.6, 0, 4, 0.7);
  const lanterns = group(scene);
  for (let i = 0; i < 18; i++) {
    const x = 96 + Math.sin(i * 2.4) * 3,
      z = 2 - i * 1.25;
    const petal = mesh(
      lanterns,
      crystal,
      unlit(0x98ffef),
      x,
      Math.max(height(x, z), 0) + 0.28,
      z,
    );
    petal.scale.set(0.18, 0.5, 0.18);
    glow(lanterns, 0x54e4fa, x, petal.position.y, z, 1.25, 0.68);
  }
  // Briar trails the hero and catches up after fast travel.
  let briar;
  function companion(p, dt) {
    if (!h.companion) {
      if (briar) briar.root.visible = false;
      return;
    }
    if (!briar) {
      briar = visitor("wolf");
      scene.add(briar.root);
      const mark = mesh(briar.root, plane, shadow, 0, 0.035, 0);
      mark.castShadow = false;
      const collar = mesh(
        briar.root,
        new T.OctahedronGeometry(0.045),
        unlit(0x82f9f8),
        0,
        0.55,
        0,
      );
      glow(collar, 0x51dcff, 0, 0, 0, 0.44, 0.65);
    }
    const root = briar.root,
      pos = root.position;
    const x = p.x + Math.cos(p.angle) * 0.89 + Math.sin(p.angle) * 0.65;
    const z = p.z - Math.sin(p.angle) * 0.89 + Math.cos(p.angle) * 0.65;
    const d = Math.hypot(x - pos.x, z - pos.z);
    if (!root.visible || d > 8) pos.set(x, footing(x, z), z);
    root.visible = true;
    const moving = d > 0.29;
    if (moving) {
      root.rotation.y = Math.atan2(x - pos.x, z - pos.z);
      const speed = Math.min(dt * 6, (dt * 4.3) / d);
      pos.x += (x - pos.x) * speed;
      pos.z += (z - pos.z) * speed;
    }
    if (!moving) root.rotation.y = p.angle + Math.PI;
    pos.y = footing(pos.x, pos.z);
    briar.tick(dt, moving, d > 1.1);
  }
  function active(e) {
    if (e.kind === "glass") return h.stage === 1 && !h.shards.includes(e.id);
    return !e.enemy || game.live(e.enemy) || (e.id === 3 && h.stage === 3);
  }
  function showTag(e, cam) {
    const { root, tag, screen, kind, enemy } = e;
    const priority = e.priority;
    if (
      (kind === "wild" && !priority) ||
      (e.distance > 17 && !priority && enemy !== c.target) ||
      e.distance > 34
    ) {
      tag.hidden = true;
      return;
    }
    screen.copy(root.position);
    screen.y += e.tall;
    screen.project(cam);
    tag.hidden =
      screen.z > 1 ||
      screen.z < -1 ||
      Math.abs(screen.x) > 1 ||
      Math.abs(screen.y) > 1;
    if (tag.hidden) return;
    tag.style.transform =
      "translate(" +
      Math.round((screen.x + 1) * innerWidth * 0.5) +
      "px," +
      Math.round((1 - screen.y) * innerHeight * 0.5) +
      "px) translate(-50%,-100%)";
    const friendly = e.id === 3 && h.stage === 3;
    const caption =
      (priority
        ? "◆  "
        : (e.id === "brin" && !h.side) || (e.id === "linn" && !h.relay)
          ? "!  "
          : "") +
      e.name +
      (enemy && !friendly
        ? "  " + Math.ceil((enemy.hp / enemy.max) * 100) + "%"
        : "");
    if (tag.textContent !== caption) tag.textContent = caption;
    tag.classList.toggle("objective", priority);
    tag.classList.toggle("chosen", !!enemy && enemy === c.target);
  }
  function frame(p, camera, t, dt, quality) {
    const objective = (p.goal = game.destination());
    companion(p, dt);
    bell.visible = h.ending === "ring";
    bell.rotation.z = Math.sin(t * 2) * 0.22;
    lanterns.visible = !!h.ending;
    lanterns.position.y =
      0.1 * Math.sin(t * 1.4) + (h.ending === "ring" ? 1 : 0.1);
    let nearest;
    camera.updateMatrixWorld();
    for (const [index, e] of list.entries()) {
      const { root, enemy, home, id, kind } = e;
      if (enemy) {
        e.x = enemy.x;
        e.z = enemy.z;
        e.circle.visible = e.warning.visible = false;
      }
      const d = (e.distance = dist(e, p));
      root.visible = active(e) && d < (quality === "low" ? 38 : 68);
      if (!root.visible) {
        e.tag.hidden = true;
        continue;
      }
      if (e.model && !e.actor) {
        e.actor = visitor(e.model);
        root.add(e.actor.root);
        if (enemy) e.actor.root.scale.setScalar(id === 3 ? 1.7 : 1.17);
        if (kind === "wild") e.tall = e.actor.height + 0.33;
      }
      let walking = false,
        fly = 0;
      if (kind === "wild") {
        const water = id === "koi",
          wing = id === "bat" || id === "bird";
        const a = t * (water ? 0.38 : wing ? 0.45 : 0.27) + index * 3;
        const radius = water ? 3 : wing ? 6 : 1.28;
        e.x = home.x + Math.sin(a) * radius;
        e.z = home.z + Math.cos(a) * radius * 0.53;
        root.rotation.y = Math.atan2(Math.cos(a), -Math.sin(a) * 0.53);
        if (wing) fly = 3.1 + 0.75 * Math.sin(t * 1.5 + index);
        walking = true;
      } else if (kind === "glass") {
        e.gem.rotation.y = t * 1.75;
        e.gem.position.y = 0.57 + 0.11 * Math.sin(t * 3);
      } else if (enemy) {
        root.rotation.y = Math.atan2(p.x - e.x, p.z - e.z);
        walking = enemy.threat && enemy.wind <= 0 && enemy.stun <= 0;
        e.actor.root.rotation.x =
          enemy.stun > 0 ? 0.39 : enemy.wind > 0 ? -0.16 : 0;
        if (id === 4) fly = 0.45 + 0.17 * Math.sin(t * 2);
        if (c.target === enemy || enemy.threat)
          effects.place(e.circle, e.x, e.z, 0.77 + 0.04 * Math.sin(t * 5));
        if (enemy.wind > 0) {
          effects.place(
            e.warning,
            enemy.impact.x,
            enemy.impact.z,
            enemy.radius,
          );
          e.warning.material.opacity = 0.63 + 0.32 * Math.sin(t * 14);
        }
      } else {
        root.rotation.y =
          Math.atan2(p.x - e.x, p.z - e.z) + (e.rig ? Math.PI : 0);
        if (
          e.rig &&
          (d < 16 || Math.floor(t * 12) !== Math.floor((t - dt) * 12))
        )
          idlePose(e.rig, t + index, 0.18 * Math.sin(t * 0.9 + index));
      }
      if (e.actor) {
        e.elapsed = (e.elapsed || 0) + dt;
        if (d < 14 || e.elapsed > (d > 30 ? 0.125 : 0.054)) {
          e.actor.tick(e.elapsed, walking, !!enemy && walking);
          e.elapsed = 0;
        }
      }
      const ref = kind === "wild" ? home : e;
      e.priority = Math.hypot(objective[0] - ref.x, objective[1] - ref.z) < 0.4;
      root.position.set(
        e.x,
        id === "koi"
          ? -0.09
          : footing(e.x, e.z) + fly + (id === "brin" ? 0.11 : 0),
        e.z,
      );
      if (
        (kind === "speaker" ||
          kind === "glass" ||
          (kind === "wild" && ["stag", "wolf", "deer"].includes(id)) ||
          (id === 3 && h.stage === 3)) &&
        dist(e, p) < 5.1 &&
        (!nearest ||
          (e.priority && !nearest.priority) ||
          (e.priority === nearest.priority && nearest.distance > d))
      )
        nearest = e;
      showTag(e, camera);
    }
    effects.update(dt, t, p, c, classes[h.job].color);
    return nearest;
  }
  return { list, frame, effects, active };
}
