import * as T from "three";
import { surface, height, random, TAU, smooth } from "./world.js";

import { plant } from "./botany.js";
import { air } from "./field.js";

// A local cache of terrain vertices. Falling drops use exactly the same
// triangles as the path and the hoof prints, including on steep banks.
function terrainSamples() {
  const keys = new Int32Array(4096).fill(-1),
    values = new Float32Array(4096);
  return (x, z) => {
    const a = Math.round(x / 0.8),
      b = Math.round(z / 0.8);
    const key = (a + 512) * 1024 + b + 512,
      i = (a & 63) * 64 + (b & 63);
    if (keys[i] !== key) {
      keys[i] = key;
      values[i] = height(x, z);
    }
    return values[i];
  };
}

// Index the plants actually placed by this shard. Broad leaves intercept
// drops near their crowns. Blades and flower stems let rain through.
export function rainSurfaces() {
  const cells = new Map(),
    sample = terrainSamples();
  function add(x, y, z, r, curve) {
    const item = { x, y, z, r2: r * r, curve };
    for (let i = Math.floor((x - r) / 2); i <= Math.floor((x + r) / 2); i++)
      for (let j = Math.floor((z - r) / 2); j <= Math.floor((z + r) / 2); j++) {
        const key = i * 1000 + j;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(item);
      }
  }
  function register({ patches, pads, small }) {
    for (const [x, y, z, w, h, , , , , , kind] of patches)
      if (kind >= plant.myrtle && kind <= plant.laurel)
        add(x, y + 0.81 * h, z, w * 0.32, h * 0.24);
    for (const [x, y, z, w, h, , , , , , kind] of small)
      if (kind === plant.hosta) add(x, y + 0.61 * h, z, w * 0.26, h * 0.19);
    for (const [x, y, z, w] of pads) add(x, y, z, w * 0.8, 0);
  }
  function leafAt(x, z) {
    const list = cells.get(Math.floor(x / 2) * 1000 + Math.floor(z / 2));
    let top = -Infinity;
    if (list)
      for (const p of list) {
        const d = ((x - p.x) ** 2 + (z - p.z) ** 2) / p.r2;
        if (d < 1) top = Math.max(top, p.y - p.curve * d);
      }
    return top;
  }
  return { register, leafAt, groundAt: (x, z) => surface(x, z, sample) };
}

// Two bounded instance buffers, independent of the number of raindrops.
// Each event is anchored in the world, so ripples stay put when riding.
export function splashes(scene) {
  const capacity = 420,
    rng = random(515),
    temp = new T.Object3D(),
    color = new T.Color();
  function pool(geometry, count) {
    const material = new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      fog: false,
      toneMapped: false,
    });
    const m = new T.InstancedMesh(geometry, material, count);
    m.count = 0;
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.renderOrder = 3;
    scene.add(m);
    return m;
  }
  const beads = pool(new T.OctahedronGeometry(1), capacity * 4);
  const rings = pool(
    new T.RingGeometry(0.89, 1, 22).rotateX(-Math.PI / 2),
    capacity * 2,
  );
  function draw(m, x, y, z, w, h, tint, light) {
    temp.position.set(x, y, z);
    temp.scale.set(w, h, w);
    temp.updateMatrix();
    m.setMatrixAt(m.count, temp.matrix);
    m.setColorAt(m.count++, color.setHex(tint).multiplyScalar(light * light));
  }
  const events = Array.from({ length: capacity }, () => ({ time: -Infinity }));
  let next = 0;
  function hit(x, y, z, kind, time) {
    const e = events[next];
    next = (next + 1) % capacity;
    Object.assign(e, {
      x,
      y,
      z,
      kind,
      time,
      angle: rng() * TAU,
      size: 0.7 + rng() * 0.6,
    });
  }
  function update(t, cam, intensity) {
    rings.count = beads.count = 0;
    if (!intensity) return;
    for (const e of events) {
      const age = t - e.time,
        leaf = e.kind === "leaf",
        water = e.kind === "water";
      if (age > 0.68) continue;
      const { x, y, z, size, angle } = e;
      const brightness =
        intensity * smooth(14, 5, Math.hypot(x - cam.x, z - cam.z));
      if (brightness < 0.01) continue;
      if (water)
        for (let i = 0; i < 2; i++) {
          const life = (age - i * 0.115) / 0.53;
          if (life > 0 && life < 1)
            draw(
              rings,
              x,
              0.018,
              z,
              (0.028 + 0.33 * life) * size,
              1,
              0x98eafa,
              brightness * (1 - life) * 0.4,
            );
        }
      // A leaf holds a glint, then sheds one heavier bead from its edge.
      if (leaf && age < 0.48) {
        const drop = Math.max(0, age - 0.14);
        const travel = Math.min(0.2, age * 0.98) * size;
        const h = y + 0.02 - 6 * drop * drop;
        if (h > 0.01)
          draw(
            beads,
            x + Math.cos(angle) * travel,
            h,
            z + Math.sin(angle) * travel,
            0.024 * size,
            (0.022 + drop * 0.15) * size,
            0xafffff,
            brightness * (1 - age / 0.48) * 0.92,
          );
      }
      for (let i = 0; i < (leaf ? 2 : 4); i++) {
        const life =
          age / ((leaf ? 0.14 : water ? 0.21 : 0.175) * size * (1 - 0.09 * i));
        if (life >= 1) continue;
        const dir = angle + i * 2.4,
          r = life * (leaf ? 0.28 : 0.17) * size;
        const peak = leaf ? 0.074 : water ? 0.16 : 0.11;
        const w = 0.016 * size * (1 - 0.6 * life);
        draw(
          beads,
          x + Math.cos(dir) * r + air.value.x * age * 0.12,
          y + 0.016 + 4 * peak * size * life * (1 - life),
          z + Math.sin(dir) * r + air.value.y * age * 0.12,
          w,
          w * (leaf ? 1.25 : 2.2),
          leaf ? 0xaaffee : 0xb8dcff,
          brightness * (1 - life) * 0.86,
        );
      }
    }
    for (const m of [rings, beads])
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        m.instanceColor.needsUpdate = true;
      }
  }
  return { hit, update };
}
