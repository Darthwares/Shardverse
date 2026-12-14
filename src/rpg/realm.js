import * as T from "three";
import { height, footing, METRES } from "../world.js";
import { group, mesh, paint, unlit, haze, glow, texture } from "../art.js";
import { visitor } from "../assets/visitors.js";
import { warden } from "../assets/warden.js";
import {
  animals,
  glass,
  bells,
  melody,
  shrines,
  storyCast,
  classes,
  speakers,
} from "./library.js";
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
  [3, 3, 1, 1, 0, 2],
  [1, 4, 2, 2, 2, 1],
  [2, 3, 0, 1, 1, 1],
  [4, 0, 1, 0, 0, 4],
];
export function elf(index) {
  const rig = warden();
  const [hair, skin, cut, job, eyes, tier] = portraits[index];
  rig.dress({
    ...newHero(),
    body: [1, 5, 7].includes(index) ? 1 : 0,
    common: index === 3 || index === 1,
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
    tag.onclick = (ev) =>
      ev.detail === 0 && (kind === "foe" ? select(e.enemy) : interact(e));
    const shade = mesh(root, plane, shadow, 0, 0.032, 0);
    shade.castShadow = false;
    shade.scale.setScalar(1.32);
    list.push(e);
    return e;
  }
  for (const [i, [id, x, z]] of storyCast.entries()) {
    const e = entity(x, z, speakers[id][0], "speaker", id);
    e.index = i;
    e.rig = elf(i);
    e.rig.root.scale.setScalar(1.18 / METRES);
    e.root.add(e.rig.root);
    e.tall = 1.03;
  }
  for (const [id, x, z] of animals)
    entity(x, z, id[0].toUpperCase() + id.slice(1), "wild", id, id);
  for (const enemy of game.enemies) {
    const e = entity(enemy.x, enemy.z, enemy.name, "foe", enemy.i, enemy.model);
    e.enemy = enemy;
    if (enemy.model === "warden") {
      const rig = warden();
      rig.dress({
        ...newHero(),
        body: e.id % 2,
        cut: e.id % 3,
        wraith: e.id === 3 ? 2 : 1,
        variant: e.id,
        hood: e.id % 2 === 1,
        gear: Array(6).fill([1, 4, 2, 3][e.id % 4]),
      });
      e.model = null;
      e.rig = rig;
      rig.root.scale.setScalar(
        (e.id === 3 ? 2.55 : e.id === 1 ? 1.68 : 1.32) / METRES,
      );
      e.root.add(rig.root);
      e.tall = e.id === 3 ? 1.93 : e.id === 1 ? 1.35 : 1.04;
    }
    if (e.id === 4) e.tall = 4.3;
    e.circle = effects.ring(0xfb617a);
    e.warning = effects.ring(e.id === 4 ? 0xff6b24 : 0xe337ff);
    e.gloom = glow(e.root, 0xaf3fff, 0, e.tall * 0.4, 0, e.tall * 2, 0.29);
  }
  const crystal = new T.OctahedronGeometry(0.24);
  for (const [i, [x, z]] of glass.entries()) {
    const [title, tint] = bells[i];
    const e = entity(x, z, title + " glass", "glass", i);
    e.gem = group(e.root);
    mesh(e.gem, crystal, unlit(tint)).scale.set(0.59, 1.36, 0.48);
    const gilt = paint(0xf8bb64, { metalness: 0.3 });
    for (const side of [1, -1]) {
      const piece = mesh(
        e.gem,
        new T.TorusGeometry(0.24, 0.021, 6, 18, 2.34),
        gilt,
      );
      piece.rotation.z = (side * Math.PI) / 2 - 1.17;
    }
    glow(e.root, tint, 0, 0.5, 0, 1.95, 0.8);
  }
  const chasedGold = texture(512, (ctx, size, rng) => {
    const g = ctx.createLinearGradient(0, 0, 0, size);
    for (const [p, c] of [
      [0, "#412035"],
      [0.19, "#ffd389"],
      [0.32, "#381f41"],
      [0.53, "#17334a"],
      [0.72, "#39465b"],
      [0.88, "#cf863a"],
      [1, "#fff1a1"],
    ])
      g.addColorStop(p, c);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    for (let j = 0; j < 18000; j++) {
      ctx.fillStyle = j % 2 ? "#53334022" : "#ffddba22";
      ctx.fillRect(rng() * size, rng() * size, 2, 4);
    }
    ctx.strokeStyle = "#ffd785";
    ctx.lineWidth = 3;
    for (const y of [99, 116, 147, 163, 352, 361, 386, 406]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
    for (let x = 0; x < size; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 167);
      ctx.quadraticCurveTo(x + 5, 241, x + 32, 305);
      ctx.quadraticCurveTo(x + 59, 241, x + 64, 167);
      ctx.moveTo(x, 348);
      ctx.lineTo(x + 32, 252);
      ctx.lineTo(x + 64, 348);
      ctx.stroke();
      ctx.fillStyle = "#fff0ae";
      ctx.fillRect(x + 29, 202, 6, 27);
      ctx.beginPath();
      ctx.arc(x + 32, 324, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const brass = paint(0xffdd99, {
    map: chasedGold,
    metalness: 0.45,
    roughness: 0.33,
    side: T.DoubleSide,
  });
  const casting = new T.LatheGeometry(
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
  );
  for (const [i, [x, z]] of shrines.entries()) {
    const [title, tint] = bells[i];
    const e = entity(x, z, title + " bell", "shrine", i);
    e.tall = 1.77;
    e.bell = group(e.root, 0, 1.08, 0);
    e.bell.scale.setScalar(0.8);
    mesh(e.bell, casting, brass);
    const enamel = unlit(tint);
    const filigree = paint(0xe7b068, { metalness: 0.41, roughness: 0.33 });
    for (let j = 0; j < 6; j++) {
      const a = (Math.PI * j) / 3;
      const facet = mesh(
        e.bell,
        crystal,
        enamel,
        0.432 * Math.cos(a),
        0.046,
        0.432 * Math.sin(a),
      );
      facet.scale.set(0.14, 0.54, 0.14);
    }
    mesh(
      e.bell,
      new T.TorusGeometry(0.455, 0.019, 6, 48),
      filigree,
      0,
      -0.084,
      0,
    ).rotation.x = Math.PI / 2;
    const halo = mesh(
      e.root,
      new T.TorusGeometry(0.58, 0.012, 5, 48),
      enamel,
      0,
      0.28,
      0,
    );
    halo.rotation.x = Math.PI / 2;
    e.halo = halo;
    mesh(
      e.bell,
      new T.TorusGeometry(0.142, 0.037, 8, 24),
      filigree,
      0,
      0.72,
      0,
    );
    mesh(e.bell, new T.SphereGeometry(0.146), unlit(tint), 0, -0.51, 0);
    for (const y of [-0.46, -0.35, 0.32]) {
      const band = mesh(
        e.bell,
        new T.TorusGeometry(
          y > 0 ? 0.4 : y < -0.4 ? 0.685 : 0.57,
          0.021,
          6,
          40,
        ),
        unlit(tint),
        0,
        y,
        0,
      );
      band.rotation.x = Math.PI / 2;
    }
    e.light = glow(e.bell, tint, 0, -0.64, 0, 2.8, 0.74);
  }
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
    if (e.kind === "glass") return game.available(e.id);
    if (e.kind === "shrine") return h.stage >= 3 && h.ending !== "silence";
    if (e.enemy?.fall > 0) return true;
    return (
      !e.enemy ||
      game.live(e.enemy) ||
      (e.id === 3 && h.stage === 3 && h.tolls === 6)
    );
  }
  const foot = new T.Vector3(),
    top = new T.Vector3();
  let view;
  function pick(x, y, element) {
    const tag = element?.closest?.(".nametag");
    if (tag) return list.find((e) => e.tag === tag && !tag.hidden);
    if (!view) return;
    let best,
      score = Infinity;
    for (const e of list) {
      if (!e.root.visible || e.distance > 32 || e.enemy?.fall > 0) continue;
      foot.copy(e.root.position);
      top.copy(foot);
      top.y += e.tall;
      foot.project(view);
      top.project(view);
      if (foot.z > 1 || foot.z < -1) continue;
      const bottom = ((1 - foot.y) * innerHeight) / 2,
        end = ((1 - top.y) * innerHeight) / 2;
      const scale = Math.max(
        0,
        Math.min(1, (bottom - y) / (bottom - end || 1)),
      );
      const mid = ((1 + foot.x + (top.x - foot.x) * scale) * innerWidth) / 2;
      const radius = Math.max(
        12,
        Math.abs(bottom - end) *
          (e.id === 4 ? 0.5 : e.kind === "glass" ? 0.36 : 0.25),
      );
      const d =
        Math.hypot(x - mid, y - (bottom + (end - bottom) * scale)) / radius;
      if (d < 1 && d + e.distance * 0.012 < score) {
        best = e;
        score = d + e.distance * 0.012;
      }
    }
    return best;
  }
  function marker(e) {
    switch (e.id) {
      case "sera":
        return !h.stage ? "!" : h.stage === 5 ? "?" : "";
      case "torren":
        return h.stage === 1 ? (h.shards.length === 3 ? "?" : "…") : "";
      case "ilyra":
        return h.stage === 2
          ? h.shards.length === 6
            ? "?"
            : "…"
          : h.stage === 4 && h.keeper
            ? "?"
            : "";
      case "brin":
        return !h.side
          ? "!"
          : h.side === 1
            ? h.wild.length === 3
              ? "?"
              : "…"
            : "";
      case "linn":
        return !h.relay ? "!" : h.relay === 3 ? "?" : "";
      default:
        return e.priority ? "?" : "";
    }
  }
  const occupied = [];
  function showTag(e, cam) {
    const { root, tag, screen, kind, enemy } = e;
    const priority = e.priority;
    if (
      enemy?.fall > 0 ||
      (kind === "shrine" && h.stage !== 3) ||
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
    const friendly = !!enemy && e.id === 3 && h.stage === 3;
    const hostile = enemy && !friendly;
    const selected = hostile && enemy === c.target;
    const sign = kind === "speaker" || friendly ? marker(e) : "";
    const activeWind = hostile && enemy.wind > 0;
    const role = kind === "speaker" ? speakers[e.id][1] : "";
    const key = [
      sign,
      selected,
      priority,
      e.distance < 14,
      activeWind,
      enemy?.attack,
      hostile ? enemy.hp : "",
      kind === "shrine" && melody.indexOf(e.id) < h.tolls,
    ].join("/");
    if (key !== e.labelKey) {
      tag.classList.toggle("chosen", !!selected);
      tag.classList.toggle("objective", priority);
      tag.classList.toggle("hostile", !!hostile);
      tag.innerHTML =
        (sign
          ? '<strong class="' +
            (sign === "…" ? "pending" : "") +
            '">' +
            (sign === "…" ? "?" : sign) +
            "</strong>"
          : "") +
        "<b>" +
        (kind === "shrine" && melody.indexOf(e.id) < h.tolls ? "✓ " : "") +
        e.name +
        "</b>" +
        (role && e.distance < 14 ? "<small>&lt;" + role + "&gt;</small>" : "");
      if (hostile) {
        const hp = Math.ceil((100 * enemy.hp) / enemy.max);
        tag.innerHTML +=
          '<div class="vital"><i style="width:' +
          hp +
          '%"></i><em>' +
          [2, 2, 3, 4, 6, 1, 3, 3, 2, 2][e.id] +
          "</em><span>" +
          hp +
          "%</span></div>" +
          (activeWind
            ? '<div class="vital wind"><i></i><span>' +
              enemy.attack +
              "</span></div>"
            : "");
      }
      e.labelKey = key;
    }
    if (activeWind)
      tag.querySelector(".wind i").style.width =
        100 * (1 - enemy.wind / enemy.duration) + "%";
    const x = Math.round((screen.x + 1) * innerWidth * 0.5);
    let y = Math.round((1 - screen.y) * innerHeight * 0.5);
    const height = sign ? 69 : activeWind ? 56 : hostile ? 40 : role ? 34 : 22;
    for (let j = 0; j < occupied.length; j++) {
      const box = occupied[j];
      if (
        Math.abs(x - box.x) < (kind === "shrine" ? 98 : 156) &&
        y > box.top &&
        y - height < box.y
      ) {
        y = box.top - 3;
        j = -1;
      }
    }
    occupied.push({ x, y, top: y - height });
    tag.style.transform =
      "translate(" + x + "px," + y + "px) translate(-50%,-100%)";
  }
  function frame(p, camera, t, dt, quality) {
    const objective = (p.goal = game.destination());
    companion(p, dt);
    view = camera;
    occupied.length = 0;
    lanterns.visible = !!h.ending;
    lanterns.position.y =
      0.1 * Math.sin(t * 1.4) + (h.ending === "ring" ? 1 : 0.1);
    let nearest;
    camera.updateMatrixWorld();
    for (const [index, e] of list.entries()) {
      const { root, enemy, home, id, kind } = e;
      if (enemy) {
        if (enemy.fall > 0) enemy.fall = Math.max(0, enemy.fall - dt);
        e.x = enemy.x;
        e.z = enemy.z;
        e.circle.visible = e.warning.visible = false;
      }
      if (kind === "glass") [e.x, e.z] = game.drops[id];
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
      } else if (kind === "shrine") {
        const tuned = melody.indexOf(id) < h.tolls;
        e.light.visible = e.halo.visible = tuned;
        e.bell.rotation.z = tuned ? 0.16 * Math.sin(t * 2 + id) : 0;
        e.bell.position.y = 1.08 + 0.09 * Math.sin(t * 1.4 + id);
      } else if (enemy) {
        root.rotation.y =
          Math.atan2(p.x - e.x, p.z - e.z) + (e.rig ? Math.PI : 0);
        walking =
          enemy.threat &&
          enemy.wind <= 0 &&
          enemy.stun <= 0 &&
          d > ([2, 3, 4].includes(id) ? 8 : 1.45);
        enemy.flinch = Math.max(0, (enemy.flinch || 0) - dt);
        enemy.release = Math.max(0, (enemy.release || 0) - dt);
        if (e.rig)
          e.rig.update({
            t,
            dt,
            f: 0,
            pose:
              enemy.fall > 0
                ? "Death01"
                : enemy.wind > 0
                  ? "Spell_Simple_Idle_Loop"
                  : enemy.stun > 0 || enemy.flinch > 0
                    ? "Hit_Chest"
                    : enemy.release > 0
                      ? "Spell_Simple_Shoot"
                      : walking
                        ? "Zombie_Walk_Fwd_Loop"
                        : "Zombie_Idle_Loop",
          });
        else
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
      e.priority =
        kind === "shrine"
          ? false
          : Math.hypot(objective[0] - ref.x, objective[1] - ref.z) < 0.4;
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
          (kind === "shrine" &&
            h.stage === 3 &&
            h.tolls < 6 &&
            melody.indexOf(id) >= h.tolls) ||
          (kind === "wild" && ["stag", "wolf", "deer"].includes(id)) ||
          (enemy && id === 3 && h.stage === 3)) &&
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
  return { list, frame, effects, active, pick };
}
