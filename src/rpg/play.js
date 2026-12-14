import "./style.css";
import * as T from "three";
import { campaign, newHero, stats, dist } from "./adventure.js";
import { classes, chapters, sets, slots } from "./library.js";
import { panels, glyph } from "./panels.js";
import { realm } from "./realm.js";
import { footing, METRES } from "../world.js";
const $ = (id) => document.getElementById(id);
const key = "shardverse.ferry.1";
function load() {
  try {
    const state = JSON.parse(localStorage.getItem(key));
    if (
      state &&
      Array.isArray(state.gear) &&
      state.gear.length === slots.length &&
      state.gear.every(
        (tier, i) =>
          Number.isInteger(tier) &&
          sets[tier] &&
          Array.isArray(state.bag?.[i]) &&
          state.bag[i].includes(tier) &&
          state.bag[i].every((item) => sets[item]),
      ) &&
      [state.shards, state.wild, state.freed].every(Array.isArray) &&
      Number.isFinite(state.xp) &&
      classes[state.job] &&
      chapters[state.stage]
    )
      return { ...newHero(), ...state };
  } catch {}
  return newHero();
}
export function adventure({
  scene,
  camera,
  player: p,
  actor,
  audio,
  ui,
  move,
  stopMoving,
  settings,
  face,
}) {
  const hero = load(),
    game = campaign(hero, save, notify),
    c = game.combat;
  const field = realm(scene, game, $("labels"), interact, select);
  const dialogs = panels(
    game,
    audio,
    save,
    apply,
    () => {
      localStorage.removeItem(key);
      location.replace(location.pathname);
    },
    move,
    stopMoving,
  );
  const hp = $("hero").querySelectorAll(".meter span"),
    digits = $("hero").querySelectorAll("em");
  const actionButtons = [],
    dmg = [];
  let nearest,
    spellTime = 0,
    noticeTimer,
    dressed = "",
    chime = false,
    oldJob = -1;
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(hero));
    } catch {
      $("progress")?.replaceChildren("Browser storage is unavailable.");
    }
  }
  function toast(text) {
    $("notice").textContent = text;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => ($("notice").textContent = ""), 2700);
  }
  function notify(ev) {
    if (ev.type === "dead") {
      dialogs.fallen();
      return;
    }
    if (ev.type === "impact") {
      field.effects.burst(
        ev.target,
        { ...ev, kind: "impact" },
        ev.i === 4 ? 0xff9140 : 0xd068ff,
      );
      return;
    }
    if (ev.type === "spell") {
      spellTime = 0.62;
      audio.effect(ev.i);
      if (ev.target !== p)
        face(Math.atan2(p.x - ev.target.x, p.z - ev.target.z));
      field.effects.burst(p, ev, classes[hero.job].color);
      return;
    }
    if (ev.type === "hit" || ev.type === "hurt") {
      if (ev.type === "hurt") audio.effect(5);
      if (!settings.numbers) return;
      const node = document.createElement("b");
      node.className = "damage" + (ev.type === "hurt" ? " hurt" : "");
      node.textContent = ev.type === "hurt" ? "−" + ev.power : ev.power;
      $("labels").append(node);
      const o = ev.target ?? p;
      dmg.push({
        node,
        pos: new T.Vector3(o.x, footing(o.x, o.z) + 1.12, o.z),
        age: 0,
      });
      return;
    }
    if (ev.type === "reward") {
      audio.effect(4);
      apply();
    }
    toast(ev.text);
  }
  function apply() {
    const signature = [
      hero.job,
      hero.skin,
      hero.hair,
      hero.eyes,
      hero.cut,
      ...hero.gear,
    ].join("/");
    if (signature !== dressed) {
      actor.character.dress(hero);
      dressed = signature;
    }
    if (oldJob === hero.job) return;
    oldJob = hero.job;
    const job = classes[hero.job];
    $("hero").firstElementChild.outerHTML = glyph(4 + hero.job * 4);
    $("actions").replaceChildren();
    actionButtons.length = 0;
    job.spells.forEach(([name, amount, cost, cd, r, kind, description], i) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", name + " (" + (i + 1) + ")");
      b.innerHTML =
        glyph(4 + hero.job * 4 + i) +
        "<span></span><kbd>" +
        (i + 1) +
        "</kbd><em></em><div><b>" +
        name +
        "</b>" +
        description +
        "<small>" +
        amount +
        " base · " +
        cost +
        " focus · " +
        cd +
        "s" +
        (r ? " · " + Math.round(r * METRES) + "m" : "") +
        "</small></div>";
      b.onclick = () => cast(i);
      actionButtons.push(b);
      $("actions").append(b);
    });
  }
  function select(m) {
    if (m.i === 3 && hero.stage === 3) {
      interact(field.list.find((e) => e.enemy === m));
      return;
    }
    if (!game.live(m) || dist(p, m) > 32) {
      toast("Move closer to select that target");
      return;
    }
    c.target = m;
  }
  function interact(e) {
    if (!e || !field.active(e) || dist(e, p) > 5.1) {
      toast("Move within reach and press E");
      return;
    }
    if (c.active) {
      toast("Finish combat first");
      return;
    }
    if (e.kind === "glass") {
      game.collect(e.id);
      return;
    }
    if (e.kind === "wild") {
      const n = hero.wild.length;
      game.observe(e.id);
      if (n === hero.wild.length)
        toast(
          hero.side
            ? "Already studied"
            : "Find Brin in Starlight Inn to learn about these tracks",
        );
      return;
    }
    dialogs.conversation(e.kind === "foe" ? "keeper" : e.id, e.index);
  }
  function cast(i) {
    game.cast(i, p);
  }
  function character() {
    if (c.active) toast("Finish combat before changing gear");
    else dialogs.character();
  }
  $("hero").onclick = $("character").onclick = character;
  $("questLog").onclick = $("journal").onclick = dialogs.journal;
  $("interact").onclick = () => interact(nearest);
  window.addEventListener(
    "keydown",
    (e) => {
      if (dialogs.book.open) {
        const book = dialogs.book,
          typing = e.target.matches("input, select, textarea");
        if (
          e.code === "Escape" ||
          (!typing &&
            ((book.className === "log" && e.code === "KeyN") ||
              (book.className === "wardrobe" &&
                ["KeyK", "KeyI"].includes(e.code))))
        ) {
          e.preventDefault();
          if (!c.dead) book.close();
        } else if (book.className === "talk" && !typing && !e.repeat) {
          const options = book.querySelectorAll(".choice");
          const pick =
            e.code === "KeyE" && options.length === 1
              ? 0
              : e.code.startsWith("Digit")
                ? Number(e.code.at(-1)) - 1
                : -1;
          if (options[pick]) {
            e.preventDefault();
            options[pick].click();
          }
        }
        e.stopImmediatePropagation();
        return;
      }
      if (ui.panel.open || e.ctrlKey || e.metaKey || e.altKey) return;
      const code = e.code;
      if (
        ![
          "Tab",
          "KeyN",
          "KeyE",
          "KeyK",
          "KeyI",
          "Digit1",
          "Digit2",
          "Digit3",
          "Digit4",
        ].includes(code)
      )
        return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      audio.start();
      if (code === "Tab") {
        if (!game.target(p, e.shiftKey ? -1 : 1))
          toast("No hostile target nearby");
      } else if (code === "KeyN") dialogs.journal();
      else if (code === "KeyE") interact(nearest);
      else if (code.startsWith("Digit")) cast(Number(code.at(-1)) - 1);
      else character();
    },
    true,
  );
  apply();
  function update(time, dt, climate) {
    game.tick(dt, p);
    if (spellTime > 0) {
      spellTime -= dt;
      const pose = Math.sin((Math.PI * Math.max(0, spellTime)) / 0.62);
      actor.character.bones.ShoulderR.rotation.x += pose * 1.68;
      actor.character.bones.ShoulderL.rotation.x += pose * 1.06;
      actor.character.bones.Spine.rotation.y += pose * 0.21;
    }
    if (hero.ending === "ring" && climate.hour >= 18 && climate.hour < 19) {
      if (!chime) {
        audio.effect(6);
        chime = true;
      }
    } else chime = false;
    nearest = field.frame(p, camera, time, dt, settings.quality);
    const point = p.goal;
    const range = Math.round(
      Math.hypot(p.x - point[0], p.z - point[1]) * METRES,
    );
    const delta =
      Math.atan2(p.x - point[0], p.z - point[1]) - camera.rotation.y;
    const marker = ["↑", "↖", "←", "↙", "↓", "↘", "→", "↗"][
      (8 + Math.round((delta * 4) / Math.PI)) % 8
    ];
    function label(el, value) {
      if (el.textContent !== value) el.textContent = value;
    }
    const tracker = $("questLog");
    label(
      tracker.querySelector("strong"),
      hero.tracking === "relay"
        ? "The Forty Names"
        : hero.tracking === "wild"
          ? "Tracks in the Heather"
          : hero.tracking === "dragon"
            ? "The wind eater"
            : chapters[hero.stage][0],
    );
    label(
      tracker.querySelector("span"),
      point[2] + "  ·  " + range + " m  " + marker,
    );
    label(
      $("character"),
      hero.created ? "K   Character" : "K   Customize hero",
    );
    const attr = stats(hero);
    label(
      $("hero").querySelector("b"),
      hero.name + "  ·  " + classes[hero.job].name + "  " + attr.level,
    );
    hp[0].style.width = (100 * c.hp) / attr.max + "%";
    hp[1].style.width = c.focus + "%";
    hp[2].style.width = (attr.level === 20 ? 100 : hero.xp % 100) + "%";
    label(
      digits[0],
      Math.ceil(c.hp) + " / " + attr.max + (c.ward ? "  +" + c.ward : ""),
    );
    label(digits[1], Math.floor(c.focus) + " focus");
    $("interact").hidden = !nearest || c.active;
    if (nearest)
      label(
        $("interact"),
        "E   ✦   " +
          (nearest.kind === "glass"
            ? "Gather bell glass"
            : nearest.kind === "wild"
              ? "Study " + nearest.id
              : "Speak to " + nearest.name),
      );
    $("target").hidden = !c.target;
    if (c.target) {
      const m = c.target;
      label(
        $("target").querySelector("b"),
        m.name + "  ·  " + Math.ceil(m.hp) + " / " + m.max,
      );
      $("target").querySelector("span").style.width =
        (m.hp / m.max) * 100 + "%";
      label(
        $("target").querySelector("small"),
        m.wind > 0
          ? (m.echo
              ? "ECHO · DODGE  ·  "
              : m.i === 4
                ? "FIRE · MOVE  ·  "
                : "MOVE  ·  ") +
              m.wind.toFixed(1) +
              " s"
          : m.stun > 0
            ? "Stunned"
            : Math.floor(dist(p, m) * METRES) + " m",
      );
    }
    actionButtons.forEach((b, i) => {
      const spell = classes[hero.job].spells[i];
      const cd = Math.max(c.cool[i], c.global);
      b.querySelector("span").style.height = (100 * cd) / spell[3] + "%";
      label(b.querySelector("em"), cd > 0.01 ? cd.toFixed(1) : "");
      b.classList.toggle("dry", c.focus < spell[2]);
    });
    for (let i = dmg.length - 1; i >= 0; i--) {
      const d = dmg[i];
      d.age += dt;
      if (d.age > 1) {
        d.node.remove();
        dmg.splice(i, 1);
        continue;
      }
      const pos = d.pos.clone().project(camera);
      d.node.hidden = pos.z > 1;
      d.node.style.transform =
        "translate(" +
        ((pos.x + 1) * innerWidth) / 2 +
        "px," +
        (((1 - pos.y) * innerHeight) / 2 - 65 * d.age) +
        "px)";
      d.node.style.opacity = 1 - d.age * d.age;
    }
  }
  return { update, book: dialogs.book };
}
