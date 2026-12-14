import {
  classes,
  bells,
  melody,
  shrines,
  sets,
  slots,
  foes,
  animals,
  glass,
  locationOf,
  speakers,
} from "./library.js";
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function newHero() {
  return {
    name: "Elowen",
    body: 0,
    job: 0,
    hair: 0,
    skin: 0,
    cut: 0,
    eyes: 0,
    gear: [0, 0, 0, 0, 0, 0],
    bag: slots.map(() => [0, 1]),
    stage: 0,
    shards: [],
    tolls: 0,
    freed: [],
    wild: [],
    side: 0,
    ending: "",
    keeper: false,
    xp: 0,
    wins: 0,
    dragon: false,
    tracking: "main",
    created: false,
    companion: false,
    relay: 0,
  };
}
export function stats(hero) {
  const level = 1 + Math.min(19, Math.floor(hero.xp / 100));
  let max = 125 + (level - 1) * 14,
    power = (level - 1) * 3;
  for (const i of hero.gear) {
    max += sets[i].health;
    power += sets[i].power;
  }
  return { level, max, power };
}
export function opening(h, who, n = 0) {
  switch (who) {
    case "sera":
      return h.stage === 0
        ? "toll"
        : h.stage === 5
          ? h.ending === "ring"
            ? "coatSong"
            : "coatHome"
          : h.stage === 6
            ? "home"
            : "waitingSix";
    case "torren":
      return h.stage === 1 && h.shards.length === 3
        ? "confession"
        : h.stage === 2
          ? "guard"
          : h.stage > 2
            ? "witness"
            : "scoutSix";
    case "ilyra":
      return h.stage === 2 && h.freed.length === 3 && h.shards.length === 6
        ? "glassQueen"
        : h.stage === 4 && h.keeper
          ? "verdict"
          : h.stage >= 5
            ? "memory"
            : "echo";
    case "keeper":
      return "seventh";
    case "brin":
      return h.side === 2
        ? "hearth"
        : !h.side
          ? "inn"
          : h.wild.length === 3
            ? "returnInn"
            : "forest";
    case "linn":
      return h.relay === 0
        ? "letter"
        : h.relay === 3
          ? "returnLetter"
          : h.relay === 4
            ? "afterLetter"
            : "sent";
    case "mira":
      return h.relay === 1 ? "lodge" : "post";
    default:
      if (n === 5 && h.relay === 2) return "amber";
      if (n === 7 && h.stage > 1) return "patrol";
      return ["patrol", "wild", "traveller"][n % 3];
  }
}
export function campaign(hero, save, notify) {
  const enemies = foes.map(([name, model, x, z, max], i) => ({
    name,
    model,
    x,
    z,
    max,
    i,
    home: { x, z },
    hp: max,
    threat: false,
    stun: 0,
    wind: 0,
    wait: 1,
    respawn: 0,
  }));
  // A sentry drops its shard at its feet. Reloading places unclaimed
  // glass at the original watch post so it cannot be permanently lost.
  const drops = glass.map(([x, z]) => [x, z]);
  const combat = {
    hp: stats(hero).max,
    focus: 100,
    ward: 0,
    shieldTime: 0,
    dead: false,
    hush: 0,
    cool: [0, 0, 0, 0],
    global: 0,
    target: null,
    active: false,
  };
  const c = combat,
    h = hero;
  function live(m) {
    if (m.i < 3 && (h.stage !== 2 || h.freed.includes(m.i))) return false;
    if (m.i === 3 && (h.stage !== 4 || h.keeper)) return false;
    return m.hp > 0;
  }
  function reward(xp, slot, tier) {
    if (slot !== undefined) {
      if (!h.bag[slot].includes(tier)) h.bag[slot].push(tier);
      if (tier > h.gear[slot]) h.gear[slot] = tier;
    }
    const level = stats(h).level;
    h.xp += xp;
    if (stats(h).level > level) c.hp = stats(h).max;
    notify({
      type: "reward",
      text:
        "+" +
        xp +
        " XP" +
        (slot === undefined
          ? ""
          : "  ·  " + sets[tier].name + " " + slots[slot]) +
        (level < stats(h).level ? "  ·  Level " + stats(h).level : ""),
    });
    save();
  }
  function advance(action) {
    const stage = h.stage;
    const relay = ["dispatch", "stamp", "seal", "deliver"].indexOf(action);
    if (relay === h.relay) {
      h.relay++;
      h.tracking = h.relay < 4 ? "relay" : "main";
      if (h.relay === 4) reward(125, 3, 4);
      else reward(35);
    }
    if (action === "gather" && stage === 0) {
      h.stage = 1;
      reward(25);
    }
    if (action === "hunt" && stage === 1 && h.shards.length === 3) {
      h.stage = 2;
      reward(65, 3, 2);
    }
    if (
      action === "summon" &&
      stage === 2 &&
      h.freed.length === 3 &&
      h.shards.length === 6
    ) {
      h.stage = 3;
      reward(90, 1, 3);
    }
    if (action === "duel" && stage === 3 && h.tolls === 6) {
      h.stage = 4;
      save();
    }
    if (["ring", "silence"].includes(action) && stage === 4 && h.keeper) {
      h.ending = action;
      if (action === "ring") notify({ type: "song" });
      h.stage = 5;
      reward(145, 0, 4);
    }
    if (action === "finish" && stage === 5) {
      h.stage = 6;
      reward(120, 2, 4);
    }
    if (action === "track" && !h.side) {
      h.side = 1;
      h.tracking = "wild";
      save();
    }
    if (action === "boots" && h.side === 1 && h.wild.length === 3) {
      h.side = 2;
      h.tracking = "main";
      h.companion = true;
      reward(90, 5, 3);
    }
  }
  function available(i) {
    return (
      !!glass[i] &&
      !h.shards.includes(i) &&
      (i < 3 ? h.stage === 1 : h.stage === 2 && h.freed.includes(i - 3))
    );
  }
  function collect(i) {
    if (!available(i)) return;
    h.shards.push(i);
    reward(15);
    notify({ type: "bell", i, text: bells[i][0] + "  ·  " + bells[i][3] });
  }
  function strike(i) {
    if (h.stage !== 3 || h.tolls >= 6 || !bells[i]) return;
    const correct = i === melody[h.tolls];
    if (correct) {
      h.tolls++;
      if (h.tolls === 6) reward(60, 4, 3);
      else save();
    }
    notify({
      type: "bell",
      i,
      text:
        h.tolls === 6
          ? "A seventh note answers. Find the Last Keeper."
          : (correct ? "The glass holds. " : "A false note. ") +
            bells[melody[h.tolls]][2] +
            "…",
    });
  }
  function observe(name) {
    if (
      h.side !== 1 ||
      !["stag", "deer", "wolf"].includes(name) ||
      h.wild.includes(name)
    )
      return;
    h.wild.push(name);
    reward(20);
  }
  function destination() {
    const npc = (id) => [...locationOf(id), speakers[id][0]];
    if (h.tracking === "relay")
      return (
        [npc("linn"), npc("mira"), [-190, 2, "Amber Hall scout"], npc("linn")][
          h.relay
        ] ?? npc("sera")
      );
    if (h.tracking === "wild" && h.side !== 1) return npc("brin");
    if (h.tracking === "wild" && h.side === 1) {
      const next = ["stag", "deer", "wolf"].find((a) => !h.wild.includes(a));
      if (!next) return npc("brin");
      return [
        ...animals.find((a) => a[0] === next).slice(1),
        "Study the " + next + " · " + h.wild.length + "/3",
      ];
    }
    const dragon = [
      enemies[4].x,
      enemies[4].z,
      enemies[4].hp > 0
        ? "Vael • Ridge dragon"
        : "Vael returns in " + Math.ceil(enemies[4].respawn) + " s",
    ];
    if (h.tracking === "dragon") return dragon;
    if (h.stage === 1) {
      const i = glass.slice(0, 3).findIndex((_, i) => !h.shards.includes(i));
      return i < 0
        ? npc("torren")
        : [...glass[i], bells[i][0] + " glass · " + h.shards.length + "/6"];
    }
    if (h.stage === 2) {
      const i = glass.findIndex((_, i) => available(i));
      if (i >= 0)
        return [
          ...drops[i],
          "Loot " + bells[i][0] + " glass · " + h.shards.length + "/6",
        ];
      const m = enemies.slice(0, 3).find(live);
      return m
        ? [m.x, m.z, m.name.split(" •")[0] + " · " + h.freed.length + "/3"]
        : npc("ilyra");
    }
    if (h.stage === 3 && h.tolls < 6) {
      const next = melody[h.tolls];
      return [95, 6.3, bells[next][2] + " · " + h.tolls + "/6"];
    }
    if (h.stage === 3 || (h.stage === 4 && !h.keeper))
      return [enemies[3].x, enemies[3].z, "Last Keeper"];
    if (h.stage === 4) return npc("ilyra");
    if (h.stage === 6)
      return h.side !== 2 ? npc("brin") : !h.dragon ? dragon : npc("sera");
    return npc("sera");
  }
  function target(p, step = 1) {
    const list = enemies
      .filter((m) => live(m) && dist(p, m) < 28)
      .sort((a, b) => dist(p, a) - dist(p, b));
    c.auto = null;
    const old = list.indexOf(c.target);
    c.target = list.length
      ? list[old < 0 ? 0 : (old + step + list.length) % list.length]
      : null;
    return c.target;
  }
  function kill(m) {
    m.threat = false;
    m.hp = 0;
    m.respawn = 42;
    m.fall = 1.2;
    if (c.auto === m) c.auto = null;
    m.wind = 0;
    if (m === c.target) c.target = null;
    h.wins++;
    if (m.i < 3 && !h.freed.includes(m.i)) {
      h.freed.push(m.i);
      drops[m.i + 3] = [m.x, m.z];
    }
    if (m.i === 3) h.keeper = true;
    if (m.i === 4) h.dragon = true;
    reward(
      m.i === 4 ? 160 : m.i === 3 ? 100 : 32,
      m.i === 3 ? 4 : m.i === 4 ? 1 : [2, 5, 4, 0, 1, 3][(h.wins - 1) % 6],
      m.i >= 3 && m.i <= 4 ? 4 : Math.min(3, 2 + Math.floor(h.wins / 5)),
    );
  }
  function interrupt(reason) {
    c.auto = null;
    c.queue = null;
    if (!c.casting) return;
    c.casting = null;
    c.global = 0;
    if (reason) notify({ type: "hint", text: reason });
  }
  // The counter is off the global cooldown. Cancelling a windup also
  // prevents the second echo. A mistimed attempt never spends its charge.
  function hush(p) {
    if (c.dead || c.hush > 0) return false;
    const m = c.target;
    if (!m || !live(m) || m.wind <= 0 || dist(p, m) > 15) {
      notify({
        type: "hint",
        text: "Use Hush during an enemy cast within 40 m",
      });
      return false;
    }
    const attack = m.attack;
    c.hush = 10;
    p.mounted = false;
    m.wind = 0;
    m.echo = false;
    m.stun = 1.35;
    m.wait = 1.6;
    const gain = Math.min(18, 100 - c.focus);
    c.focus += gain;
    notify({
      type: "counter",
      target: m,
      text:
        "Interrupted " +
        attack +
        (gain ? " · +" + Math.ceil(gain) + " focus" : ""),
    });
    return true;
  }
  function cast(i, p, repeat = false) {
    const [name, , cost, , range] = classes[h.job].spells[i];
    const duration = classes[h.job].castTimes[i];
    if (c.dead) return false;
    if (c.casting || c.cool[i] > 0 || c.global > 0) {
      if (
        !repeat &&
        (Math.max(c.casting?.left || 0, c.cool[i], c.global) <= 0.28 ||
          (c.auto && c.casting && c.cool[i] <= c.casting.left))
      )
        c.queue = { i, target: c.target };
      return false;
    }
    const fail = (text) => {
      if (!repeat) notify({ type: "hint", text });
      return false;
    };
    if (c.focus < cost) return fail("Recover focus with your first spell");
    let m = c.target;
    if (range) {
      if (!m || !live(m)) m = target(p);
      if (!m) return fail("No hostile target nearby");
      if (dist(p, m) > range) return fail("Out of range · move closer");
    }
    if (duration && (p.lift > 0 || p.running))
      return fail("Stand still to cast");
    p.mounted = false;
    c.queue = null;
    c.global = 0.85;
    if (duration) {
      c.casting = {
        i,
        name,
        target: m,
        x: p.x,
        z: p.z,
        duration,
        left: duration,
        range,
      };
      notify({ type: "start", target: m, i });
      return true;
    }
    return resolve(i, p, m);
  }
  function resolve(i, p, m) {
    const [name, amount, cost, cd, range, type] = classes[h.job].spells[i];
    c.cool[i] = i === 0 && classes[h.job].castTimes[i] ? 0 : cd;
    c.focus = Math.min(100, c.focus - cost + (i === 0 ? 12 : 0));
    const power = amount + stats(h).power;
    notify({
      type: "spell",
      name,
      i,
      target: range ? m : p,
      kind: type,
      power,
    });
    if (range) c.active = true;
    if (type === "ward") {
      c.ward = power;
      c.shieldTime = 8;
    } else if (type === "heal") c.hp = Math.min(stats(h).max, c.hp + power);
    else
      for (const other of enemies) {
        if (
          !live(other) ||
          (other !== m && !(type === "nova" && dist(other, m) < 4))
        )
          continue;
        other.threat = true;
        if (type === "stun") {
          other.stun = other.i === 4 ? 1 : 3;
          other.wind = 0;
          other.echo = false;
        }
        const hit = other === m ? power : Math.ceil(power * 0.7);
        other.hp -= hit;
        other.flinch = 0.26;
        notify({ type: "hit", target: other, power: hit });
        if (other.hp <= 0) kill(other);
      }
    return true;
  }
  function reset(m) {
    Object.assign(m, m.home, {
      hp: m.max,
      threat: false,
      stun: 0,
      wind: 0,
      wait: 1,
      respawn: 0,
      echo: false,
    });
  }
  function revive() {
    interrupt();
    enemies.filter((m) => m.threat).forEach(reset);
    Object.assign(c, {
      hp: stats(h).max,
      focus: 100,
      dead: false,
      active: false,
      target: null,
      ward: 0,
      global: 0,
      hush: 0,
      cool: [0, 0, 0, 0],
    });
  }
  function tick(dt, p) {
    if (c.dead) return;
    c.hush = Math.max(0, c.hush - dt);
    c.global = Math.max(0, c.global - dt);
    c.shieldTime -= dt;
    if (c.shieldTime <= 0) c.ward = 0;
    for (let j = 0; j < 4; j++) c.cool[j] = Math.max(0, c.cool[j] - dt);
    const pending = c.casting;
    if (pending) {
      if (p.mounted || p.running || p.lift > 0 || dist(p, pending) > 0.12)
        interrupt("Interrupted");
      else if (
        pending.range &&
        (!live(pending.target) || dist(p, pending.target) > pending.range)
      )
        interrupt("Target out of reach");
      else if ((pending.left -= dt) <= 0) {
        c.casting = null;
        resolve(pending.i, p, pending.target);
      }
    }
    if (c.queue && !c.casting && !c.global && !c.cool[c.queue.i]) {
      const next = c.queue;
      c.queue = null;
      if (next.target === c.target && (!next.target || live(next.target)))
        cast(next.i, p);
    }
    if (c.auto && (!live(c.auto) || c.auto !== c.target || p.mounted))
      c.auto = null;
    if (c.auto && !c.queue && !c.casting && !c.global) cast(0, p, true);
    c.active = !!c.casting;
    for (const m of enemies) {
      if (!live(m)) {
        if (m.hp === 0 && m.i >= 4 && (m.respawn -= dt) <= 0) reset(m);
        continue;
      }
      const d = dist(m, p);
      if (m === c.target && d > 32) c.target = null;
      if (m.i < 3 && d < 4.6) m.threat = true;
      if (!m.threat) continue;
      if (d > 21 || dist(m, m.home) > 19) {
        if (c.auto === m) c.auto = null;
        reset(m);
        continue;
      }
      c.active = true;
      if ((m.stun -= dt) > 0) continue;
      if (m.wind > 0) {
        m.wind -= dt;
        if (m.wind <= 0) {
          m.release = 0.54;
          m.wait = m.i === 4 ? 1.35 : 1.75;
          notify({
            type: "impact",
            target: m.impact,
            i: m.i,
            radius: m.radius,
          });
          if (dist(p, m.impact) < m.radius && !(p.lift > 1.25)) {
            const damage = m.i === 4 ? 47 : m.i === 3 ? 34 : 18;
            const hit = Math.max(0, damage - c.ward);
            c.hp -= hit;
            c.ward = Math.max(0, c.ward - damage);
            notify(
              hit
                ? { type: "hurt", power: hit }
                : { type: "hint", text: "Absorbed" },
            );
            if (c.hp <= 0) {
              c.hp = 0;
              interrupt();
              c.dead = true;
              notify({ type: "dead" });
              return;
            }
          }
          // The Keeper and Vael repeat their attack at the player's
          // new position below half health. A stun cancels the echo.
          if ((m.i === 3 || m.i === 4) && !m.echo && m.hp < m.max * 0.5) {
            m.impact = { x: p.x, z: p.z };
            m.wind = m.duration = 0.96;
            m.attack = "Seventh echo";
            m.echo = true;
          } else m.echo = false;
        }
      } else if (d > ([2, 3, 4].includes(m.i) ? 8 : 1.45)) {
        const step = Math.min(d, dt * (m.i === 4 ? 3.2 : 2.36));
        m.x += ((p.x - m.x) * step) / d;
        m.z += ((p.z - m.z) * step) / d;
      }
      if (
        m.wind <= 0 &&
        (m.wait -= dt) <= 0 &&
        d < (m.i === 2 || m.i === 3 || m.i === 4 ? 15 : 2.1)
      ) {
        m.wind = m.duration = [1.16, 1.6, 1.32, 1.45, 1.6][m.i] ?? 1.22;
        m.attack =
          ["Frostbite", "Lantern flare", "Dirge", "Drowning toll", "Skyfire"][
            m.i
          ] ?? "Hollow grasp";
        m.radius = m.i >= 3 && m.i <= 4 ? 2.5 : 1.7;
        m.impact = { x: p.x, z: p.z };
      }
    }
    c.focus = Math.min(100, c.focus + dt * (c.active ? 4 : 13));
    c.hp = Math.min(stats(h).max, c.hp + dt * (c.active ? 0 : 9));
  }
  return {
    hero: h,
    enemies,
    combat,
    live,
    advance,
    drops,
    collect,
    available,
    strike,
    interrupt,
    observe,
    destination,
    target,
    cast,
    hush,
    tick,
    revive,
  };
}
