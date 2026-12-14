import { archTree } from "./assets/woodland.js";
import { clearsRoad, passages, registerRoots, pointAt } from "./crossings.js";
import { mesh, glow, unlit, group, sweep, merge, color, batch } from "./art.js";
import { meadow, wildflowers, detailRange } from "./understory.js";
import * as T from "three";
import { TAU, height, road, clearing } from "./world.js";
const { sin, cos } = Math;
export function forest(scene, objects, assets, surfaces) {
  const {
    wood,
    crowns,
    fernMat,
    types,
    frond,
    farTrunk,
    distantLeaves,
    farWood,
    random: r,
  } = assets.trees;
  const { geo: stone, mat: rock } = assets.rock;
  const smallStone = new T.DodecahedronGeometry(1);
  const plantTile = assets.plants,
    chunks = [];
  registerRoots(objects);
  const arches = [];
  const gold = unlit(0xffdda3);
  for (const [i, g] of passages.entries()) {
    const base = group(scene, g.x, g.y, g.z);
    base.rotation.y = g.angle;
    const [bark, leaves] = archTree(g.width, 302 + i);
    arches.push(mesh(base, bark, wood));
    const w = g.width;
    batch(
      scene,
      leaves,
      crowns,
      [[g.x, g.y, g.z, w, w * 1.24, w, g.angle, color(0xd45ee8)]],
      false,
    );
    // Suspended waylights frame the road from both directions.
    const chains = [];
    for (const side of [-1, 1])
      for (const sign of [-1, 1]) {
        const u = side * 3.65,
          v = sign * 6.12;
        const h = height(...pointAt(g, u, v)) - g.y + 3.6;
        chains.push(
          sweep(
            [
              [u, h, v, 0.027],
              [u, 15, v, 0.027],
            ],
            5,
            1,
          ),
        );
        chains.push(
          sweep(
            [
              [u, h - 0.55, v, 0.001],
              [u, h, v, 0.19],
              [u, h + 0.44, v, 0.001],
            ],
            6,
            1,
          ),
        );
        glow(base, 0xffaf56, u, h, v, 2.6, 0.84);
      }
    mesh(base, merge(chains), gold);
    base.updateMatrixWorld();
  }
  const elder = [
    [208, -13, 5.8],
    [148, 25, 6],
    [-95, 23, 6],
    [203, -134, 7.8],
    [-95, -194, 5.8],
    [41, 214, 6.5],
    [5, 68, 5],
  ];
  const safeElders = elder.filter(([x, z, w]) => clearsRoad(x, z, 4 * w));
  for (const [x, z, w] of safeElders) objects.add(x, z, w * 1.81);
  for (let i = -320; i < 320; i += 40)
    for (let j = -320; j < 320; j += 40) {
      const root = new T.Group();
      scene.add(root);
      const lush = new T.Group();
      root.add(lush);
      const detail = new T.Group(),
        far = new T.Group();
      root.add(detail, far);
      chunks.push({ root, lush, detail, far, x: i + 20, z: j + 20 });
      const trees = [],
        stones = [],
        herbs = [],
        ferns = [];
      const type = types[Math.floor(r() * types.length)];
      for (const [gx, gz, width] of safeElders)
        if (gx >= i && gx < i + 40 && gz >= j && gz < j + 40) {
          trees.push([
            gx,
            height(gx, gz) - 1.7,
            gz,
            width,
            width * 1.24,
            width,
            0.59,
            color(0xd45ee8),
          ]);
        }
      for (let k = 0; k < 13; k++) {
        const x = i + r() * 40,
          z = j + r() * 40,
          y = height(x, z),
          d = road(x, z),
          size = 1.01 + r() ** 2.4 * 2.2;
        if (
          clearing(x, z, size * 4) ||
          d < 6 + 4.1 * size ||
          !clearsRoad(x, z, 4.1 * size) ||
          y < 0.25 ||
          objects
            .near(x, z)
            .some((o) => Math.hypot(x - o.x, z - o.z) < o.r + size * 1.65)
        )
          continue;
        if (x > 23 && x < 218 && z < 18 && z > -316) {
          if (z > -155 || x < 172) {
            if (z > -182 || size > 1.38 || r() < 0.7) continue;
          }
        }
        if (x > 85 && x < 142 && z < 30) continue;
        if (
          Math.abs(z - 16 * Math.sin(x / 35)) < 21 ||
          Math.abs(x + 35 * sin(z / 50)) < 20
        )
          continue;
        if (d < 25 && r() < 0.68) continue;
        objects.add(x, z, 1.48 * size + 0.65);
        const tint = color(
          [0xb366ef, 0x8049ce, 0x5f67cf, 0xe479e8, 0x914ee3, 0x36bfac][
            Math.floor(r() * 6)
          ],
        );
        if (z > 100) tint.lerp(color(0x29eac3), 0.65);
        if (x < -120) tint.lerp(color(0xff66aa), 0.53);
        trees.push([
          x,
          y - 0.22,
          z,
          size,
          size * (1.03 + 0.49 * r()),
          size,
          r() * TAU,
          tint,
        ]);
      }
      batch(
        detail,
        type[0],
        wood,
        trees.map((item) => item.slice(0, 7)),
      );
      batch(
        far,
        farTrunk,
        farWood,
        trees.map((t) => t.slice(0, 7)),
        false,
      );
      batch(detail, type[1], crowns, trees, false);
      batch(far, distantLeaves, crowns, trees, false);
      for (let k = 0; k < 48; k++) {
        const x = i + r() * 40,
          z = j + r() * 40,
          y = height(x, z),
          size = 0.23 + 2.3 * r() ** 4,
          d = road(x, z);
        if (
          clearing(x, z, size) ||
          y < -1 ||
          d < 4.4 + size ||
          !clearsRoad(x, z, 1.44 * size)
        )
          continue;
        if (size > 0.53) objects.add(x, z, size + 0.33, size * 2.2);
        stones.push([
          x,
          y - 0.19,
          z,
          size,
          size * (0.5 + 0.6 * r()),
          size * 0.91,
          r() * TAU,
          color(r() < 0.4 ? 0x52777d : 0x73678d).multiplyScalar(r() + 0.45),
          r(),
          r(),
        ]);
      }
      const boulders = batch(root, stone, rock, stones);
      for (let k = 0; k < 2160; k++) {
        const x = i + r() * 40,
          z = j + r() * 40,
          d = road(x, z);
        if (clearing(x, z) || d < 2.7 + r() * 1.15) continue;
        const y = height(x, z);
        if (y < 0) continue;
        const size = 0.29 + r() * 0.73;
        meadow(herbs, x, y, z, size, r(), r(), r() * TAU);
        if (k < 25)
          ferns.push([x, y, z, size, size, size, r() * TAU, color(0x46d893)]);
        if (k < 205 && sin(x * 0.55) + cos(z * 0.8) > 0.22) {
          wildflowers(herbs, x, y, z, size, r() * TAU, r());
        }
      }
      const plants = plantTile(root, lush, i, j, herbs);
      surfaces?.register(plants);
      const tile = chunks.at(-1);
      tile.ferns = batch(lush, frond, fernMat, ferns, false);
      tile.boulders = boulders;
      tile.shrubs = root.children.filter(
        (m) => m.isInstancedMesh && m.geometry.hasAttribute("species"),
      );
    }
  let lastX = Infinity,
    lastZ = Infinity,
    lastLite;
  const update = (x, z, lite = false) => {
    if (lite === lastLite && Math.abs(x - lastX) + Math.abs(z - lastZ) < 1.5)
      return;
    lastX = x;
    lastZ = z;
    lastLite = lite;
    for (const c of chunks) {
      const d = Math.hypot(c.x - x, c.z - z);
      if (c.boulders) {
        c.boulders.geometry = d < (lite ? 57 : 121) ? stone : smallStone;
        c.boulders.visible = !lite || d < 231;
      }
      // Keep all tree silhouettes out to the horizon. Reduce fine
      // shoreline detail and small ground cover at a distance.
      for (const m of c.root.children)
        if (m.isInstancedMesh && m !== c.boulders) m.visible = !lite || d < 185;
      if (c.ferns) c.ferns.visible = d < (lite ? 38 : 62);
      for (const m of c.shrubs)
        m.geometry.setDrawRange(
          0,
          d < (lite ? 60 : 92) ? 30 : d < (lite ? 110 : 184) ? 18 : 12,
        );
      c.detail.visible = d < (lite ? 82 : 166);
      c.far.visible = !c.detail.visible;
      // Include the tile half-diagonal and the third-person boom.
      c.lush.visible = d < (lite ? 70 : detailRange + 40);
    }
  };
  const ray = new T.Raycaster();
  update.clearance = (eye, direction, distance) => {
    if (
      !passages.some(
        (g) => Math.hypot(eye.x - g.x, eye.z - g.z) < 24 + distance,
      )
    )
      return distance;
    ray.set(eye, direction);
    ray.far = distance + 0.22;
    const hit = ray.intersectObjects(arches, false)[0];
    return hit ? Math.max(0.5, hit.distance - 0.22) : distance;
  };
  return update;
}
