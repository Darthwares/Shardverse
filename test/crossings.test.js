import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import {
  passages,
  northTrail,
  ring,
  shelterAt,
  pointAt,
} from "../src/crossings.js";
import { Obstacles, height, MOUNT, follow, ride, road } from "../src/world.js";
import { forest } from "../src/flora.js";
import { woodland } from "../src/assets/woodland.js";
import { outcrop } from "../src/stone.js";
import { sky } from "../src/sky.js";
import { wayside } from "../src/wayside.js";
import { landmarks } from "../src/ruins.js";
import { climate } from "../src/climate.js";

test("the generated forest and wayside props leave the riding routes open", (t) => {
  const brush = new Proxy({}, { get: () => () => brush });
  globalThis.document = { createElement: () => ({ getContext: () => brush }) };
  t.after(() => {
    delete globalThis.document;
  });
  const scene = new T.Scene(),
    objects = new Obstacles();
  const rock = outcrop({ climate });
  sky(scene, objects, { value: 0 });
  const trees = forest(scene, objects, {
    trees: woodland({ climate }),
    rock,
    plants: () => {},
  });
  wayside(scene, objects, rock);
  landmarks(scene, objects);
  function clear([x, z]) {
    assert.ok(
      !objects.near(x, z).some((o) => Math.hypot(o.x - x, o.z - z) < o.r),
      `blocked at ${x},${z}`,
    );
  }
  for (let i = 0; i < 7200; i++) clear(ring((i * Math.PI) / 3600));
  for (let n = -211; n < 211; n += 0.2) {
    if (n < -11 && n >= -52) clear([180, n]);
    if (n >= -211 && n < -145) clear([0, n]);
    if (n >= -206 && n < -165) clear([n, 0]);
    for (const p of [northTrail(n), [n, 16 * Math.sin(n / 35)]])
      if (road(...p) < 0.0001) clear(p);
  }
  const p = { x: 180, z: 0, angle: 0, speed: 0 };
  let angle = 0;
  for (let i = 0; i < 17000 && angle < Math.PI * 2; i++) {
    const prev = Math.atan2(p.z, p.x);
    ride(p, 1 / 60, follow(p, 1 / 60), 0, MOUNT, objects);
    angle += Math.sin(prev - Math.atan2(p.z, p.x));
  }
  assert.ok(angle >= Math.PI * 2, `ride stopped at ${p.x},${p.z}`);
  for (const g of passages) {
    assert.equal(shelterAt(g.x, g.z), 1);
    assert.equal(shelterAt(...pointAt(g, 0, 12)), 0);
    const eye = new T.Vector3(g.x, g.y + 1, g.z);
    assert.ok(trees.clearance(eye, new T.Vector3(0, 1, 0), 22) < 20);
    for (let s = -10; s <= 10; s += 0.5) {
      for (let u = -3; u <= 3; u += 0.5) {
        const [x, z] = pointAt(g, u, s);
        clear([x, z]);
        const ground = height(x, z);
        const up = new T.Vector3(0, 1, 0);
        assert.equal(
          trees.clearance(new T.Vector3(x, ground + 0.01, z), up, 4.5),
          4.5,
          `low canopy at ${x} ${z}`,
        );
      }
    }
  }
});
