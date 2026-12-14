import { splashes } from "./rain.js";
import { shelterAt } from "./crossings.js";
import { air, drift } from "./field.js";
import * as T from "three";
import { random, smooth, interior } from "./world.js";
import { haze } from "./art.js";
export const seasons = ["Spring", "Summer", "Autumn", "Winter"];
export const climate = {
  hour: 17.15,
  running: true,
  season: 0,
  weather: "Auto",
  day: 1,
  condition: "Clear",
  storm: { value: 0 },
  snow: { value: 0 },
  autumn: { value: 0 },
  seasonIndex: { value: 0 },
};
export function advance(c, dt, elapsed) {
  if (c.running) {
    c.hour += dt / 30;
    if (c.hour >= 24) {
      c.hour -= 24;
      c.season = (c.season + 1) % 4;
    }
  }
  c.seasonIndex.value = c.season;
  const sun = Math.sin(((c.hour - 6) * Math.PI) / 12);
  c.day = smooth(-0.19, 0.29, sun);
  c.dusk = 1 - smooth(0.02, 0.43, Math.abs(sun));
  c.condition =
    c.weather === "Auto"
      ? elapsed % 110 < 68
        ? "Clear"
        : c.season === 3
          ? "Snow"
          : "Rain"
      : c.weather;
  const k = 1 - Math.exp(-dt * 1.4);
  c.storm.value += ((c.condition === "Clear" ? 0 : 1) - c.storm.value) * k;
  c.snow.value +=
    ((c.season === 3 ? 1 : c.condition === "Snow" ? 0.68 : 0) - c.snow.value) *
    k;
  c.autumn.value += ((c.season === 2 ? 1 : 0) - c.autumn.value) * k;
}
export function precipitation(scene, surfaces) {
  const effects = splashes(scene);
  const n = 4400,
    r = random(826),
    seeds = Float32Array.from({ length: n * 3 }, r);
  function field(streak) {
    const g = new T.BufferGeometry();
    const position = new T.BufferAttribute(
      new Float32Array(n * (streak ? 6 : 3)),
      3,
    ).setUsage(T.DynamicDrawUsage);
    g.setAttribute("position", position);
    const obj = streak
      ? new T.LineSegments(
          g,
          new T.LineBasicMaterial({
            color: 0xcce5ff,
            transparent: true,
            depthWrite: false,
          }),
        )
      : new T.Points(
          g,
          new T.PointsMaterial({
            map: haze(),
            size: 0.169,
            transparent: true,
            depthWrite: false,
          }),
        );
    obj.frustumCulled = false;
    scene.add(obj);
    return obj;
  }
  const rain = field(true),
    snow = field(false);
  const previous = new Float32Array(n).fill(-Infinity);
  const stopped = new Uint8Array(n);
  let wasRaining = false;
  return (cam, t) => {
    const raining = climate.condition === "Rain",
      obj = raining ? rain : snow;
    rain.visible = raining;
    snow.visible = climate.condition === "Snow";
    effects.update(t, cam, raining ? climate.storm.value : 0);
    if (!raining && wasRaining) {
      stopped.fill(0);
      previous.fill(-Infinity);
    }
    wasRaining = raining;
    if (!obj.visible) return;
    const pos = obj.geometry.attributes.position;
    const wrap = (f) => f - Math.floor(f) - 0.5;
    let count = 0;
    for (let j = 0; j < seeds.length; j += 3) {
      const x =
        cam.x +
        wrap(seeds[j] + (drift.value.x * (raining ? 1 : 0.48) - cam.x) / 38) *
          38 +
        (raining ? 0 : 0.48 * Math.sin(t + j));
      const z =
        cam.z +
        wrap(
          seeds[j + 1] + (drift.value.y * (raining ? 1 : 0.48) - cam.z) / 38,
        ) *
          38;
      const y =
        cam.y +
        wrap(seeds[j + 2] - (t * (raining ? 17 : 1.46) + cam.y) / 22) * 22;
      if (raining) {
        const id = j / 3,
          last = previous[id];
        previous[id] = y;
        // Each seed wraps to the top once per fall. Emit a single impact.
        if (y > last) stopped[id] = 0;
        if (stopped[id]) continue;
        if (interior(x, z) || shelterAt(x, z) > 0.35) {
          stopped[id] = 1;
          continue;
        }
        const ground = surfaces.groundAt(x, z);
        const leaf = surfaces.leafAt(x, z);
        const top = Math.max(ground, leaf, 0);
        if (y - 0.4 <= top) {
          stopped[id] = 1;
          if (last - 0.4 > top && (x - cam.x) ** 2 + (z - cam.z) ** 2 < 196)
            effects.hit(
              x,
              top,
              z,
              top === leaf ? "leaf" : top === 0 ? "water" : "earth",
              t,
            );
          continue;
        }
      } else if (interior(x, z) || shelterAt(x, z) > 0.35) continue;
      pos.setXYZ(count++, x, y, z);
      if (raining)
        pos.setXYZ(
          count++,
          x + air.value.x * 0.024,
          y - 0.4,
          z + air.value.y * 0.024,
        );
    }
    pos.needsUpdate = true;
    obj.geometry.setDrawRange(0, count);
    obj.material.opacity = (raining ? 0.29 : 1) * climate.storm.value;
  };
}
