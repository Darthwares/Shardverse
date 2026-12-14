import "./style.css";
import * as T from "three";
import { campaign, newHero, stats, dist } from "./adventure.js";
import { classes, melody, chapters, sets, slots } from "./library.js";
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
    ) {
      // Old Ferry saves beyond the watch already turned in the glass.
      if (state.tolls === undefined && state.stage >= 3) {
        state.shards = [0, 1, 2, 3, 4, 5];
        state.tolls = state.stage > 3 ? 6 : 0;
      }
      return { ...newHero(), ...state };
    }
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
  // Local encounter rehearsals never read, replace or erase the player's save.
  const rehearsal =
    import.meta.env.DEV &&
    new URLSearchParams(location.search).get("encounter");
  const preset = {
    bells: { stage: 3, shards: [0, 1, 2, 3, 4, 5], freed: [0, 1, 2], xp: 370 },
    watch: { stage: 2, shards: [0, 1, 2], xp: 135 },
  }[rehearsal];
  if (preset) move(...(preset.stage === 3 ? [95, 6.3] : [142, -11]));
  const hero = preset ? { ...newHero(), ...preset } : load(),
    game = campaign(hero, save, notify),
    c = game.combat;
  const field = realm(scene, game, $("labels"), interact, select);
  const dialogs = panels(
    game,
    audio,
    save,
    apply,
    () => {
      if (!preset) localStorage.removeItem(key);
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
    friendly,
    noticeTimer,
    dressed = "",
    chime = false,
    oldJob = -1;
  function save() {
    if (preset) return;
    try {
      localStorage.setItem(key, JSON.stringify(hero));
    } catch {
      $("progress")?.replaceChildren("Browser storage is unavailable.");
    }
  }
  function toast(text, ms = 2700) {
    $("notice").textContent = text;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => ($("notice").textContent = ""), ms);
  }
  function notify(ev) {
    if (ev.type === "counter") {
      audio.bell(5);
      field.effects.burst(
        p,
        { kind: "stun", i: 4, target: ev.target },
        0xffee88,
      );
      toast(ev.text);
      return;
    }
    if (ev.type === "start") {
      if (ev.target) face(Math.atan2(p.x - ev.target.x, p.z - ev.target.z));
      actor.character.release = 0;
      return;
    }
    if (ev.type === "song") {
      melody.forEach((i, k) => audio.bell(i, 0.46 * k));
      return;
    }
    if (ev.type === "bell") {
      audio.bell(ev.i);
      toast(ev.text, 5400);
      return;
    }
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
      actor.character.release = 0.57;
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
      hero.body,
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
        (job.castTimes[i] ? job.castTimes[i] + "s cast" : "Instant") +
        (i || !job.castTimes[i] ? " · " + cd + "s cooldown" : "") +
        (r ? " · " + Math.round(r * METRES) + "m" : "") +
        "</small></div>";
      b.onclick = () => cast(i);
      actionButtons.push(b);
      $("actions").append(b);
    });
    const hush = document.createElement("button");
    hush.id = "hush";
    hush.setAttribute("aria-label", "Hush · Interrupt (5)");
    hush.innerHTML =
      '<i><svg viewBox="0 0 48 48" fill="none" stroke="#ffeaad" stroke-width="2.2"><path d="M9 32Q15 29 15 21A9 9 0 0 1 33 21Q33 29 39 32Z M20 35Q24 42 28 35M24 7V12 M8 25Q6 18 11 13 M40 25Q42 18 37 13"/><path d="M7 41L41 7" stroke="#37152a" stroke-width="6"/><path d="M7 41L41 7" stroke="#fff" stroke-width="2.6"/></svg></i><span></span><kbd>5</kbd><em></em><div><b>Hush</b>Interrupt the target and restore 18 focus. Use during an enemy cast.<small>Instant · 10s cooldown · 40m</small></div>';
    hush.onclick = () => game.hush(p);
    $("actions").append(hush);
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
    c.auto = null;
    friendly = null;
    c.target = m;
  }
  function click(e, right) {
    audio.start();
    if (!e) {
      if (!right) {
        game.interrupt();
        c.target = friendly = null;
      }
      return;
    }
    if (e.enemy && game.live(e.enemy)) {
      select(e.enemy);
      if (right && c.target === e.enemy) {
        if (dist(p, e) > classes[hero.job].spells[0][4])
          return toast("Out of range · move closer");
        p.mounted = false;
        c.auto = c.target;
        game.cast(0, p);
      }
    } else if (field.active(e) && !e.enemy?.fall) {
      c.auto = c.target = null;
      friendly = e.kind === "speaker" || !right ? e : null;
      if (right) interact(e);
    }
  }
  function interact(e) {
    if (!e || !field.active(e) || dist(e, p) > 5.1) {
      toast("Move within reach and press E");
      return;
    }
    if (c.active || c.casting) {
      toast("Finish combat first");
      return;
    }
    if (e.kind === "shrine") {
      if (hero.tolls >= 6) audio.bell(e.id);
      else game.strike(e.id);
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
    if (game.cast(i, p) && c.target) friendly = null;
  }
  function character() {
    if (c.active || c.casting) toast("Finish combat before changing gear");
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
      if (code === "Escape" && (c.casting || c.target || friendly)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (c.casting) game.interrupt("Interrupted");
        else {
          game.interrupt();
          c.target = friendly = null;
        }
        return;
      }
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
          "Digit5",
        ].includes(code)
      )
        return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      audio.start();
      if (code === "Tab") {
        friendly = null;
        if (!game.target(p, e.shiftKey ? -1 : 1))
          toast("No hostile target nearby");
      } else if (code === "KeyN") dialogs.journal();
      else if (code === "KeyE") interact(nearest);
      else if (code === "Digit5") game.hush(p);
      else if (code.startsWith("Digit")) cast(Number(code.at(-1)) - 1);
      else character();
    },
    true,
  );
  apply();
  function update(time, dt, climate) {
    game.tick(dt, p);
    actor.character.cast = !!c.casting;
    const castBar = $("castBar");
    castBar.hidden = !c.casting;
    if (c.casting) {
      const { i, duration, left, name } = c.casting;
      const index = 4 + hero.job * 4 + i;
      if (castBar.dataset.icon !== String(index)) {
        castBar.dataset.icon = index;
        castBar.innerHTML = glyph(index) + "<span></span><b></b><em></em>";
      }
      castBar.querySelector("span").style.width =
        100 * (1 - left / duration) + "%";
      label(castBar.querySelector("b"), name);
      label(castBar.querySelector("em"), left.toFixed(1) + " s");
    }
    if (hero.ending === "ring" && climate.hour >= 18 && climate.hour < 19) {
      if (!chime) {
        notify({ type: "song" });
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
            ? "Take " + nearest.name
            : nearest.kind === "shrine"
              ? "Ring " + nearest.name
              : nearest.kind === "wild"
                ? "Study " + nearest.id
                : "Speak to " + nearest.name),
      );
    if (friendly && (!field.active(friendly) || dist(p, friendly) > 32))
      friendly = null;
    $("target").hidden = !c.target && !friendly;
    $("target").classList.toggle("friendly", !!friendly && !c.target);
    if (friendly && !c.target) {
      label($("target").querySelector("b"), friendly.name);
      $("target").querySelector("span").style.width = "100%";
      label(
        $("target").querySelector("small"),
        Math.round(dist(p, friendly) * METRES) + " m · Right-click to interact",
      );
    }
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
              (c.hush > 0 ? " s" : " s · 5 Hush")
          : m.stun > 0
            ? "Stunned"
            : (c.auto ? "Repeating · " : "") +
              Math.floor(dist(p, m) * METRES) +
              " m",
      );
    }
    const hush = $("hush");
    hush.classList.toggle(
      "ready",
      !c.hush && c.target?.wind > 0 && dist(p, c.target) <= 15,
    );
    hush.querySelector("span").style.height = c.hush * 10 + "%";
    label(hush.querySelector("em"), c.hush > 0 ? c.hush.toFixed(1) : "");
    actionButtons.forEach((b, i) => {
      const spell = classes[hero.job].spells[i];
      const cd = Math.max(c.cool[i], c.global);
      b.querySelector("span").style.height = (100 * cd) / spell[3] + "%";
      label(b.querySelector("em"), cd > 0.01 ? cd.toFixed(1) : "");
      b.classList.toggle("queued", c.queue?.i === i);
      b.classList.toggle(
        "tooFar",
        !!c.target && !!spell[4] && dist(p, c.target) > spell[4],
      );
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
  return { update, book: dialogs.book, pick: field.pick, click };
}
