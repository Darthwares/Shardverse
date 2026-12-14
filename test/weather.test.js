import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { rainSurfaces, splashes } from "../src/rain.js";
import { surface, halls } from "../src/world.js";
import { plant } from "../src/botany.js";
import { ambience, levels } from "../src/shards/ashenvale-ambience.js";
import { soundscape } from "../src/assets/ambience.js";

test("raindrops meet terrain triangles, shrub crowns and floating pads", () => {
  const surfaces = rainSurfaces();
  for (let i = -290; i < 290; i += 0.37) {
    const x = i,
      z = Math.sin(i) * 180;
    // GPU positions and the rain cache use single precision.
    assert.ok(Math.abs(surfaces.groundAt(x, z) - surface(x, z)) < 1e-5);
  }
  surfaces.register({
    patches: [[0, 3, 0, 3, 2, 0, 0, 0, 0, 0, plant.laurel]],
    small: [[12, 2, 5, 2, 1, 0, 0, 0, 0, 0, plant.hosta]],
    pads: [[3, 0.06, 2, 0.5]],
  });
  assert.ok(surfaces.leafAt(0, 0) > surfaces.leafAt(-0.5, 0));
  assert.ok(surfaces.leafAt(12, 5) > 2);
  assert.equal(surfaces.leafAt(3, 2), 0.06);
  assert.equal(surfaces.leafAt(2, 2), -Infinity);
});
test("earth scatters, a leaf sheds a bead, and water ripples twice", () => {
  const scene = new T.Scene(),
    effect = splashes(scene);
  const counts = (t) => {
    effect.update(t, { x: 0, z: 0 }, 1);
    return scene.children.map((m) => m.count);
  };
  effect.hit(0, 1, 0, "earth", 0);
  assert.deepEqual(counts(0.02), [4, 0]);
  assert.deepEqual(counts(0.35), [0, 0]);
  effect.hit(0, 2, 0, "leaf", 1);
  assert.deepEqual(counts(1.02), [3, 0]);
  assert.deepEqual(counts(1.32), [1, 0]);
  effect.hit(0, 0, 0, "water", 2);
  assert.deepEqual(counts(2.35), [0, 2]);
  assert.deepEqual(counts(2.7), [0, 0]);
});
test("outdoor sound changes with daylight, weather and shelter", () => {
  for (const file of Object.values(ambience.files)) {
    assert.equal(
      readFileSync("public/" + file.file).toString("ascii", 0, 4),
      "OggS",
    );
  }
  const p = { x: 97, z: 5 },
    c = { condition: "Rain", day: 1, snow: { value: 0 }, storm: { value: 1 } };
  const wet = levels(p, c);
  assert.ok(wet.rain > 0 && wet.lake > 0);
  assert.ok(levels(p, c, null, 1).rain < wet.rain * 0.5);
  assert.ok(levels(p, c, halls[0]).rain < wet.rain * 0.2);
  assert.ok(levels(halls[0], c, halls[0]).hearth > wet.hearth);
  const clear = levels(p, { ...c, condition: "Clear" });
  assert.ok(clear.woodland > wet.woodland && clear.rain === 0);
  const night = levels(p, { ...c, day: 0 });
  assert.ok(night.night > 0 && night.woodland === 0);
  assert.equal(levels(p, { ...c, condition: "Snow" }).rain, 0);
});
test("a late rain download cannot start a stale loop and silent loops release", async (t) => {
  const source = {
    connect() {
      return this;
    },
    start() {
      this.started = true;
    },
    stop() {
      this.stopped = true;
    },
  };
  let loads = 0;
  t.mock.method(globalThis, "fetch", async () => {
    loads++;
    return { ok: true, arrayBuffer: async () => new ArrayBuffer(0) };
  });
  const ctx = {
    currentTime: 0,
    decodeAudioData: async () => ({ duration: 20 }),
    createBufferSource: () => source,
    createGain: () => ({ gain: { setTargetAtTime() {} }, disconnect() {} }),
  };
  const mix = soundscape(ctx, { rain: {} }, { rain: ambience.files.rain });
  mix({ rain: 0.5 });
  mix({ rain: 0.4 });
  mix({ rain: 0 });
  await new Promise(setImmediate);
  assert.equal(loads, 1);
  assert.ok(!source.started);
  mix({ rain: 0.4 });
  await new Promise(setImmediate);
  assert.ok(source.started && source.loop);
  mix({ rain: 0 });
  ctx.currentTime = 9;
  mix({});
  assert.ok(source.stopped);
});
