import { test } from "node:test";
import assert from "node:assert/strict";
import {
  follow,
  ride,
  Obstacles,
  START,
  METRES,
  MOUNT,
  RUN,
  road,
  height,
  footing,
  gravity,
  leap,
} from "../src/world.js";
const spawn = () => ({ x: START, z: 0, speed: 0, angle: 0 });
test("the mounted pace covers twice the ground in the same time", () => {
  const walk = spawn(),
    gallop = spawn(),
    objects = new Obstacles();
  walk.speed = RUN;
  gallop.speed = MOUNT;
  for (let i = 0; i < 60; i++) {
    ride(walk, 1 / 60, 1, 0, RUN, objects);
    ride(gallop, 1 / 60, 1, 0, MOUNT, objects);
  }
  assert.ok(Math.abs(gallop.z * METRES + 14) < 1e-6);
  assert.ok(Math.abs(walk.z * 2 - gallop.z) < 1e-6);
});
test("an obstacle stops the stag even across a spatial cell boundary", () => {
  const p = spawn(),
    objects = new Obstacles();
  objects.add(180, -11, 2.1);
  for (let i = 0; i < 180; i++) ride(p, 1 / 60, 1, 0, MOUNT, objects);
  assert.ok(Math.abs(p.z + 8.9) < 1e-6);
});
test("strafe retains heading and a diagonal does not give a speed bonus", () => {
  const p = spawn(),
    objects = new Obstacles();
  for (let i = 0; i < 60; i++) ride(p, 1 / 60, 0, 0, RUN, objects, 1);
  assert.ok(p.x > START + 2 && p.z === 0 && p.angle === 0);
  for (let i = 0; i < 60; i++) {
    const moved = ride(p, 1 / 60, 1, 0, RUN, objects, 1);
    assert.ok(moved * 60 <= RUN + 0.0001);
  }
  assert.ok(p.z < -1 && p.angle === 0);
});
test("jump clears a low obstacle, rejects a mid-air leap and lands once", () => {
  const p = spawn(),
    o = new Obstacles();
  o.add(START, -2.1, 0.55, 0.72);
  assert.ok(leap(p));
  let landings = 0,
    max = 0;
  const startY = height(p.x, p.z);
  for (let i = 0; i < 120; i++) {
    if (i === 19) assert.ok(!leap(p));
    if (gravity(p, 1 / 60)) landings++;
    max = Math.max(max, p.lift + (height(p.x, p.z) - startY) * METRES);
    ride(p, 1 / 60, 1, 0, MOUNT, o);
  }
  assert.ok(max > 1.6 && max < 1.8 && p.z < -4);
  assert.equal(landings, 1);
  assert.equal(p.lift, 0);
});
test("running off Mirrorwater ledge preserves altitude until gravity lands the player in water", () => {
  for (const fps of [12, 60, 120])
    for (const pace of [RUN, MOUNT]) {
      const p = { ...spawn(), x: 97, z: 2, vy: 0, lift: 0, speed: pace },
        o = new Obstacles();
      let peak = 0,
        landings = 0;
      for (let i = 0; i < fps * 3; i++) {
        if (gravity(p, 1 / fps)) landings++;
        for (let j = 0; j < 4; j++) {
          const before = footing(p.x, p.z) * METRES + p.lift;
          ride(p, 1 / (fps * 4), 1, 0, pace, o);
          if (p.lift > 0.1) {
            assert.ok(
              Math.abs(footing(p.x, p.z) * METRES + p.lift - before) < 1e-6,
            );
            assert.ok(!leap(p));
          }
          peak = Math.max(peak, p.lift);
        }
      }
      assert.ok(peak > 4 && p.z < -1 && !p.lift && landings === 1);
    }
});
test("a rider in the lake can wade back onto the road via the western shore", () => {
  const p = { ...spawn(), x: 55, z: -8, angle: Math.PI },
    o = new Obstacles();
  assert.ok(height(p.x, p.z) < -0.31);
  for (let i = 0; i < 60 * 12; i++) {
    gravity(p, 1 / 60);
    ride(p, 1 / 60, 1, 0, MOUNT, o);
    if (road(p.x, p.z) < 0.5) break;
  }
  assert.ok(road(p.x, p.z) < 0.5 && height(p.x, p.z) > 1);
});
test("the steep Mirrorwater bank stops direct runs, diagonal climbs and repeated jumps", () => {
  for (const fps of [12, 60, 120])
    for (const angle of [Math.PI, Math.PI - 0.65, Math.PI + 0.7]) {
      const p = { ...spawn(), x: 97, z: -0.98, angle },
        objects = new Obstacles();
      const base = height(p.x, p.z);
      for (let i = 0; i < fps * 2; i++) {
        gravity(p, 1 / fps);
        leap(p);
        for (let j = 0; j < 4; j++)
          ride(p, 1 / (4 * fps), 1, 0, MOUNT, objects);
      }
      assert.ok(height(p.x, p.z) < base + 0.65);
    }
});
for (const fps of [12, 60, 120])
  test("guided circuit stays on dry road at " + fps + " fps", () => {
    const p = spawn(),
      objects = new Obstacles();
    let length = 0,
      west = false;
    for (let i = 0; i < 245 * fps; i++) {
      const forward = follow(p, 1 / fps);
      for (let j = 0; j < 4; j++)
        length += ride(p, 1 / (fps * 4), forward, 0, MOUNT, objects);
      assert.ok(road(p.x, p.z) < 1.4);
      assert.ok(height(p.x, p.z) > 0);
      if (p.x < -145) west = true;
      if (west && p.x > 0 && p.z <= 0) break;
    }
    assert.ok(length > 3200 && length < 3250);
    assert.ok(Math.hypot(p.x - START, p.z) < 1);
  });
