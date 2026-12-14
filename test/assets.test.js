import test from "node:test";
import { statSync } from "node:fs";
import { lament } from "../src/shards/ashenvale-music.js";
import assert from "node:assert/strict";
import * as T from "three";
import { assets, core } from "../src/assets/index.js";
import { library } from "../src/assets/library.js";
import { playlist } from "../src/assets/playlist.js";
import { actors } from "../src/stag.js";
import { advanceField, sway } from "../src/field.js";

test("pack metadata, versioning and dependencies are checked before construction", () => {
  let calls = 0;
  const id = "valley/pond@1",
    pack = {
      author: "Guest",
      usage: "Test",
      items: [
        {
          id,
          title: "Pond",
          create: (_, options) => {
            calls++;
            return options;
          },
        },
      ],
    };
  const lib = library(core, pack);
  assert.throws(() => library(core, core), /Duplicate/);
  assert.throws(() => library({ ...pack, usage: "" }), /Invalid/);
  assert.throws(
    () => lib.load({ first: id, second: "none/missing@1" }, {}),
    /Unknown/,
  );
  assert.throws(
    () => lib.load({ first: id, second: "forest/elders@1" }, {}),
    /needs climate/,
  );
  assert.equal(calls, 0);
  assert.equal(
    lib.load({ water: { id, options: { depth: 5 } } }, {}).water.depth,
    5,
  );
  assert.ok(!assets.list().some((x) => x.id === id));
});

test("independent skinned rigs keep their weights and socket through locomotion", (t) => {
  const brush = new Proxy(
    {},
    {
      get() {
        return () => brush;
      },
    },
  );
  globalThis.document = { createElement: () => ({ getContext: () => brush }) };
  t.after(() => {
    delete globalThis.document;
  });
  const recipe = { mount: "actors/moonstag@1", rider: "actors/wayfarer@1" };
  const { mount, rider } = assets.load(recipe, {});
  assert.notEqual(assets.load(recipe, {}).mount.saddle, mount.saddle);
  for (const rig of [mount, rider]) {
    assert.ok(rig.skeleton instanceof T.Skeleton);
    assert.ok(rig.skins.length);
    for (const m of rig.skins) {
      assert.ok(m.isSkinnedMesh);
      assert.equal(m.skeleton, rig.skeleton);
      const { skinIndex, skinWeight, position } = m.geometry.attributes;
      assert.equal(skinWeight.count, position.count);
      assert.ok(skinIndex.array.every((i) => i < rig.skeleton.bones.length));
      assert.ok(skinWeight.array.some((w) => w > 0 && w < 1));
      for (let i = 0; i < skinWeight.count; i++)
        assert.ok(Math.abs(skinWeight.getX(i) + skinWeight.getY(i) - 1) < 1e-6);
    }
  }
  const scene = new T.Scene(),
    pair = actors(scene, mount, rider, {
      footing: (x, z) => 0.12 * x + 0.05 * z,
    });
  for (let i = 0; i < 120; i++) {
    const mounted = i % 40 < 20;
    pair.update(
      i * 0.1,
      i * 0.5,
      (i % 7) / 6,
      0.1,
      i % 12 === 5 ? 1 : 0,
      i % 12 === 6,
      0.05,
      mounted,
      Math.sin(i),
      (i % 9) - 4,
    );
    scene.updateMatrixWorld(true);
    assert.equal(rider.root.parent, mounted ? mount.saddle : pair.root);
    assert.equal(mount.root.visible, mounted);
    for (const rig of [mount, rider]) {
      rig.skeleton.update();
      assert.ok(rig.skeleton.boneMatrices.every(Number.isFinite));
    }
  }
});

test("ground contact fades at rest and in air without flattening grass", () => {
  const shader = { uniforms: {}, vertexShader: "#include <project_vertex>" };
  sway(shader, "fern");
  const stamps = shader.uniforms.contacts.value;
  const p = { x: 2, z: 2, angle: 0, mounted: true, lift: 0 };
  advanceField(1, 0.1, 0, p, 0, 12);
  assert.ok(stamps.some((s) => s.w > 0));
  advanceField(2, 0.6, 0, p, 0, 0);
  assert.ok(stamps.every((s) => s.w === 0));
  advanceField(3, 0.1, 0, { ...p, lift: 1 }, 0, 12);
  assert.ok(stamps.every((s) => s.w === 0));
  assert.doesNotMatch(shader.vertexShader, /transformed\.y\s*[-+*]?=/);
});

test("Ashenvale ships four local recordings under relative Pages paths", () => {
  assert.deepEqual(
    lament.recordings.map((song) => song.name),
    ["Seven Bells", "Lament", "Quiet Vigil", "Echoes"],
  );
  for (const { file } of lament.recordings) {
    assert.match(file, /^\.\/music\/[\w-]+\.mp3$/);
    assert.ok(
      statSync(new URL("../public/" + file, import.meta.url)).size > 1000000,
    );
  }
});

test("Seven Bells keeps distinct bilingual timings for both singers", () => {
  const [first, second] = lament.recordings.filter((t) => t.cues);
  for (const { cues } of [first, second]) {
    assert.equal(cues.length, 32);
    for (const [i, c] of cues.entries()) {
      assert.ok(
        c.start >= (cues[i - 1]?.end ?? 0) &&
          c.start < c.end &&
          c.end <= 358.76,
      );
      assert.ok(c.original && c.english);
    }
    assert.equal(cues.at(-1).english, "Is it you?");
  }
  assert.notEqual(first.cues.at(-1).start, second.cues.at(-1).start);
});

test("playlist rotates, ignores stale events and falls back once on error", async () => {
  let failed = 0;
  const order = [];
  const media = { pause() {}, play: async () => {} };
  const queue = playlist(
    media,
    [{ file: "a" }, { file: "b" }],
    (i) => order.push(i),
    () => failed++,
  );
  queue.play(0);
  assert.equal(media.src, "a");
  media.onended();
  assert.equal(media.src, "b");
  media.onended();
  assert.deepEqual(order, [0, 1, 0]);
  const stale = media.onended;
  queue.stop();
  stale();
  assert.deepEqual(order, [0, 1, 0]);
  media.play = async () => {
    throw new Error("offline");
  };
  queue.play(0);
  media.onerror();
  await Promise.resolve();
  assert.equal(failed, 1);
  const { score } = assets.load({ score: "music/chamber@1" }, {});
  assert.equal(score.bars * score.seconds, 360);
});
