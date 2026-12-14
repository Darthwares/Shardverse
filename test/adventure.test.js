import { mouseGesture } from "../src/rpg/mouse.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Story } from "inkjs";
import { campaign, newHero, stats, opening } from "../src/rpg/adventure.js";
import { classes, melody, storyCast, locationOf } from "../src/rpg/library.js";
import { voices } from "../server/voices.js";
import { Box3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { creatures, fitVisitor } from "../src/assets/visitors.js";
const script = JSON.parse(readFileSync("src/rpg/story.json", "utf8"));

function gameAt(job = 0) {
  const hero = { ...newHero(), job };
  let snapshot;
  const events = [];
  const game = campaign(
    hero,
    () => (snapshot = structuredClone(hero)),
    (e) => events.push(e),
  );
  function talk(
    who,
    answers = [],
    idx = storyCast.findIndex((row) => row[0] === who),
  ) {
    const story = new Story(script);
    story.ChoosePathString(opening(hero, who, idx));
    let step = 0;
    do {
      if (!story.Continue().trim()) {
        assert.ok(!story.canContinue);
        break;
      }
      const [actor, ...tags] = story.currentTags;
      assert.equal(actor, who);
      for (const t of tags) if (!t.startsWith("line:")) game.advance(t);
      if (!story.currentChoices.length) break;
      story.ChooseChoiceIndex(answers[step++] ?? 0);
    } while (story.canContinue);
  }
  function win(i) {
    const foe = game.enemies[i];
    const p = { x: foe.x, z: foe.z + 1.5, mounted: true };
    assert.equal(game.target(p), foe);
    for (let step = 0; foe.hp > 0 && step < 500; step++) {
      for (const spell of [3, 1, 0]) if (game.cast(spell, p)) break;
      game.tick(0.06, p);
    }
    assert.equal(foe.hp, 0);
    assert.equal(p.mounted, false);
    assert.equal(game.combat.dead, false);
    for (let i = 0; i < 100; i++) game.tick(0.06, p);
  }
  return {
    hero,
    game,
    talk,
    win,
    events,
    restore: () =>
      campaign(
        snapshot,
        () => {},
        () => {},
      ),
  };
}

for (const [idx, job] of classes.entries()) {
  for (const [choice, ending] of ["ring", "silence"].entries()) {
    test(job.name + " can finish The Six Bells • " + ending, () => {
      const { hero, game, talk, win, restore } = gameAt(idx);
      assert.equal(game.live(game.enemies[0]), false);
      talk("sera", [1, 1]);
      assert.equal(hero.stage, 0);
      talk("sera");
      for (const id of [0, 0, 2, 5]) game.collect(id);
      talk("torren");
      assert.equal(hero.stage, 1);
      game.collect(1);
      talk("torren");
      assert.equal(hero.stage, 2);
      for (const id of [0, 1, 2]) {
        game.collect(id + 3);
        assert.equal(hero.shards.length, 3 + id);
        win(id);
        game.collect(id + 3);
        game.collect(id + 3);
      }
      assert.equal(hero.shards.length, 6);
      assert.equal(restore().live(game.enemies[1]), false);
      talk("ilyra");
      assert.equal(hero.stage, 3);
      game.advance("duel");
      game.strike(5);
      assert.equal(hero.stage, 3);
      assert.equal(hero.tolls, 0);
      melody.forEach(game.strike);
      assert.equal(restore().hero.tolls, 6);
      talk("keeper");
      assert.equal(hero.stage, 4);
      assert.equal(opening(hero, "ilyra"), "echo");
      win(3);
      talk("ilyra", [choice]);
      talk("sera");
      assert.equal(hero.stage, 6);
      assert.equal(hero.ending, ending);
      assert.equal(restore().hero.gear[0], 4);
      const xp = hero.xp;
      talk("sera");
      assert.equal(hero.xp, xp);
      assert.ok(stats(hero).level >= 5);
      win(4);
      assert.equal(restore().hero.dragon, true);
    });
  }
}
test("side quests stay independent and reward the companion and cloak once", () => {
  const { hero, game, talk, restore } = gameAt();
  hero.tracking = "wild";
  assert.deepEqual(game.destination().slice(0, 2), locationOf("brin"));
  talk("brin", [1, 0]);
  for (const a of ["wolf", "wolf", "stag", "bird", "deer"]) game.observe(a);
  assert.equal(hero.wild.length, 3);
  talk("brin");
  assert.ok(restore().hero.companion);
  talk("linn");
  assert.equal(game.destination()[2], "Mira");
  talk("mira");
  assert.equal(hero.relay, 2);
  talk("patrol", [], 5);
  talk("linn");
  assert.equal(hero.gear[3], 4);
  assert.equal(hero.stage, 0);
  const xp = hero.xp;
  talk("brin");
  talk("linn");
  assert.equal(hero.xp, xp);
});
test("combat respects focus, cooldowns, targeting, wards, jumping and recovery", () => {
  const { game, events } = gameAt();
  const c = game.combat,
    m = game.enemies[5],
    p = { x: m.x, z: m.z + 1, lift: 0 };
  assert.equal(game.target(p), m);
  assert.notEqual(game.target(p), m);
  assert.equal(game.target(p, -1), m);
  c.focus = 0;
  assert.ok(!game.cast(1, p));
  assert.ok(game.cast(0, p));
  assert.equal(c.focus, 0);
  assert.ok(c.casting);
  assert.ok(!game.cast(0, p));
  const wait = (n) => {
    for (let i = 0; i < n; i++) game.tick(0.05, p);
  };
  wait(25);
  assert.ok(c.focus >= 12);
  wait(23);
  assert.ok(m.wind > 0);
  assert.ok(game.cast(2, p));
  wait(26);
  assert.equal(c.ward, 24);
  c.ward = 0;
  p.lift = 1.5;
  wait(70);
  assert.equal(c.hp, 125);
  p.lift = 0;
  wait(650);
  assert.ok(c.dead);
  assert.equal(events.at(-1).type, "dead");
  game.revive();
  assert.equal(m.hp, m.max);
  assert.ok(!c.dead);
  assert.ok(!c.active);
});
test("all dialogue knots have their correct subtitles, voice actor and bundled MP3", () => {
  const lines = readFileSync("story/mirrorwater.ink", "utf8").split(/\r?\n/);
  let key;
  const keys = new Set();
  for (const line of lines) {
    if (line.startsWith("===")) key = line.split(" ")[1];
    if (!line.includes(" # ")) continue;
    const story = new Story(script);
    story.ChoosePathString(key);
    const [text, actor] = line.split(" # ");
    assert.equal(story.Continue().trim(), text);
    assert.ok(voices[actor]);
    assert.equal(story.currentTags[0], actor);
    assert.ok(story.currentTags.includes("line:" + key));
    assert.ok(!keys.has(key));
    keys.add(key);
    const sound = readFileSync("public/voices/" + key + ".mp3");
    assert.ok(
      sound.length > 10000 &&
        (sound.toString("ascii", 0, 3) === "ID3" || sound[0] === 255),
      key,
    );
  }
  assert.ok(keys.size >= 48);
});
test("all visitors have self-contained glTF models", () => {
  for (const id of creatures) {
    const bytes = readFileSync("public/actors/" + id + ".glb");
    assert.equal(bytes.toString("ascii", 0, 4), "glTF");
    assert.equal(bytes.readUInt32LE(8), bytes.length);
    const data = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)));
    assert.ok(data.meshes.length);
    assert.ok(
      [...(data.images ?? []), ...data.buffers].every(
        (x) => !x.uri || x.uri.startsWith("data:"),
      ),
    );
  }
});

test("animated visitors keep their intended height and stand on the ground", async () => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  for (const id of ["wolf", "dragon"]) {
    const data = readFileSync("public/actors/" + id + ".glb");
    const gltf = await loader.parseAsync(
      data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
      "",
    );
    const model = clone(gltf.scene);
    fitVisitor(model, 1);
    const box = new Box3().setFromObject(model, true);
    assert.ok(
      Math.abs(box.max.y - 1) < 0.001 && Math.abs(box.min.y) < 0.001,
      id,
    );
  }
});
test("Movement interrupts without cost and repeat casts stop on deselect", () => {
  const { game } = gameAt(),
    m = game.enemies[5],
    c = game.combat,
    p = { x: m.x, z: m.z + 1 };
  game.target(p);
  game.cast(3, p);
  game.tick(0.12, p);
  assert.equal(m.hp, m.max);
  p.x += 0.4;
  game.tick(0.12, p);
  assert.equal(c.casting, null);
  assert.equal(c.focus, 100);
  assert.equal(c.cool[3], 0);
  c.auto = m;
  for (let i = 0; i < 50; i++) game.tick(0.06, p);
  assert.equal(m.hp, m.max - 56);
  game.interrupt();
  assert.equal(c.auto, null);
  assert.equal(c.casting, null);
});
test("Mouse chords in either order suppress both clicks, drags do not target", () => {
  for (const first of [0, 2]) {
    const mouse = mouseGesture(),
      base = { clientX: 5, clientY: 20 };
    const one = { ...base, button: first, buttons: first === 0 ? 1 : 2 };
    assert.equal(mouse.down(one), false);
    assert.equal(mouse.down({ ...base, buttons: 3, button: 2 - first }), true);
    assert.ok(!mouse.up(one));
    assert.ok(!mouse.up({ ...one, buttons: 0 }));
    mouse.down(one);
    mouse.move({ ...one, clientX: 18 });
    assert.ok(!mouse.up({ ...one, buttons: 0 }));
    mouse.down(one);
    assert.equal(mouse.up({ ...one, buttons: 0 }).button, first);
  }
});
test("Hush counters an active cast and leaves the player's own cast intact", () => {
  const { game, events } = gameAt(),
    c = game.combat,
    m = game.enemies[5],
    p = { x: m.x, z: m.z + 1 };
  game.target(p);
  m.threat = true;
  assert.equal(game.hush(p), false);
  for (let i = 0; i < 21; i++) game.tick(0.05, p);
  assert.ok(m.wind > 0);
  c.focus = 50;
  game.cast(1, p);
  assert.ok(game.hush(p));
  assert.equal(c.focus, 68);
  assert.equal(c.casting.i, 1);
  assert.equal(m.wind, 0);
  assert.equal(c.hush, 10);
  assert.equal(events.at(-1).type, "counter");
  for (let i = 0; i < 36; i++) game.tick(0.05, p);
  assert.equal(c.hp, 125);
  assert.equal(m.hp, m.max - 39);
});
test("Sentry loot follows a pursuing enemy and reloads at the watch post", () => {
  const { game, hero, restore } = gameAt(),
    m = game.enemies[0],
    p = { x: m.x + 5, z: m.z };
  hero.stage = 2;
  hero.shards = [0, 1, 2];
  game.target(p);
  m.threat = true;
  m.hp = 1;
  game.cast(0, p);
  for (let i = 0; i < 30; i++) game.tick(0.05, p);
  assert.notEqual(m.x, m.home.x);
  assert.deepEqual(game.destination().slice(0, 2), [m.x, m.z]);
  assert.deepEqual(restore().destination().slice(0, 2), [m.home.x, m.home.z]);
});
test("Both Veilwarden outfits bind the shared animation pack and ship their textures", () => {
  const read = (name) => {
    const b = readFileSync("public/wardens/" + name + ".glb");
    return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)));
  };
  const pack = read("motions");
  assert.equal(pack.animations.length, 20);
  for (const name of ["male", "female"]) {
    const g = read(name);
    const joints = new Set(g.skins[0].joints.map((i) => g.nodes[i].name));
    assert.equal(joints.size, 65);
    for (const a of pack.animations)
      for (const channel of a.channels)
        assert.ok(joints.has(pack.nodes[channel.target.node].name));
    for (const image of g.images)
      assert.equal(
        readFileSync("public/wardens/" + image.uri).toString("ascii", 8, 12),
        "WEBP",
      );
  }
});
