import * as T from "three";
import { air } from "./field.js";
import { climate } from "./climate.js";
import { texture, haze, v } from "./art.js";
import { height, road, random, TAU, interior } from "./world.js";

function imprint(hoof) {
  const map = texture(128, (c) => {
    c.fillStyle = "white";
    function oval(x, y, w, h, a) {
      c.beginPath();
      c.ellipse(x, y, w, h, a, 0, TAU);
      c.fill();
    }
    if (hoof) {
      for (const side of [-1, 1]) {
        oval(64 + side * 21, 52, 17, 40, -0.22 * side);
        oval(64 + side * 28, 101, 8, 9, 0);
      }
    } else {
      oval(64, 42, 29, 36, 0.12);
      oval(62, 97, 23, 18, 0);
      for (let i = 0; i < 4; i++) c.clearRect(25, 20 + i * 13, 75, 4);
    }
  });
  return new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });
}

// Sample the same two triangles as each 0.8-unit ground quad.
// This keeps small prints flush even where the analytic height bends away.
export function surface(x, z) {
  const s = 0.8,
    a = Math.floor(x / s) * s,
    b = Math.floor(z / s) * s,
    u = (x - a) / s,
    w = (z - b) / s;
  const h10 = height(a + s, b),
    h01 = height(a, b + s);
  if (u + w < 1) return (1 - u - w) * height(a, b) + u * h10 + w * h01;
  return (u + w - 1) * height(a + s, b + s) + (1 - u) * h01 + (1 - w) * h10;
}
export function traces(scene) {
  const r = random(973),
    templates = [imprint(false), imprint(true)];
  const marks = Array.from({ length: 100 }, () => {
    const m = new T.Mesh(new T.PlaneGeometry(1, 1, 3, 3), templates[0].clone());
    m.visible = false;
    scene.add(m);
    return m;
  });
  const fleck = new T.OctahedronGeometry(1),
    cloud = new T.PlaneGeometry();
  const bits = Array.from({ length: 190 }, (_, i) => {
    const mist = i % 4 === 0;
    const m = new T.Mesh(
      mist ? cloud : fleck,
      mist
        ? new T.MeshBasicMaterial({
            map: haze(),
            transparent: true,
            depthWrite: false,
          })
        : new T.MeshLambertMaterial({ transparent: true, depthWrite: false }),
    );
    scene.add(m);
    m.visible = false;
    return { m, mist, velocity: v(), life: 0 };
  });
  const wakes = Array.from({ length: 12 }, () => {
    const wake = new T.Mesh(
      new T.RingGeometry(0.92, 1, 40).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({
        color: 0x88ffff,
        transparent: true,
        depthWrite: false,
      }),
    );
    scene.add(wake);
    wake.visible = false;
    wake.renderOrder = 2;
    return wake;
  });
  let index = 0,
    particle = 0,
    distance = 0,
    side = 1;
  function stamp(x, z, angle, mounted, landed) {
    const ground = surface(x, z),
      water = ground < 0,
      y = Math.max(0, ground),
      snow = !water && climate.snow.value > 0.5,
      wet = water || climate.condition === "Rain",
      leaf = road(x, z) > 3.1 && !snow;
    const m = marks[index++ % marks.length];
    m.material.map = templates[+mounted].map;
    m.material.color.set(snow ? 0x485276 : wet ? 0x140d20 : 0x28162a);
    m.material.opacity = snow ? 0.79 : wet ? 0.68 : 0.52;
    m.visible = !water;
    m.position.set(x, y, z);
    if (water) {
      const wake = wakes[index % wakes.length];
      wake.position.set(x, 0.024, z);
      wake.visible = true;
      wake.userData.age = 0;
    }
    const a = m.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const u = ((i % 4) / 3 - 0.5) * (mounted ? 0.195 : 0.14),
        w = (Math.floor(i / 4) / 3 - 0.5) * (mounted ? 0.226 : 0.205);
      const dx = u * Math.cos(angle) + w * Math.sin(angle),
        dz = w * Math.cos(angle) - u * Math.sin(angle);
      a.setXYZ(i, dx, surface(x + dx, z + dz) - y + 0.009, dz);
    }
    a.needsUpdate = true;
    m.userData.life = snow ? 17 : wet ? 4 : 9;
    const count = landed ? 22 : mounted ? 9 : 5;
    for (let i = 0; i < count; i++) {
      const b = bits[particle++ % bits.length],
        obj = b.m;
      obj.visible = true;
      obj.position.set(x + r() * 0.14 - 0.07, y + 0.035, z + r() * 0.14 - 0.07);
      b.velocity.set(r() - 0.5, (0.5 + r()) * (landed ? 1.7 : 1), r() - 0.5);
      b.life = b.max = b.mist ? 0.36 + r() * 0.31 : 0.28 + r() * 0.43;
      obj.material.color.set(
        snow
          ? 0xdbefff
          : wet
            ? 0x98c6e9
            : leaf
              ? r() < 0.5
                ? 0xf4ad49
                : 0x9add71
              : 0xc78e69,
      );
      obj.rotation.set(r() * TAU, angle, r() * TAU);
      if (!b.mist) obj.scale.set(0.022, 0.018, leaf ? 0.076 : 0.033);
    }
  }
  const previous = new T.Vector2();
  return (p, dt, moved, landed, cam) => {
    const dx = p.x - previous.x,
      dz = p.z - previous.y;
    previous.set(p.x, p.z);
    if (!p.lift && !interior(p.x, p.z) && Math.hypot(dx, dz) < 1) {
      distance += moved;
      const interval = p.mounted ? 1.61 : 1.02;
      if (distance >= interval || landed) {
        distance = landed ? 0 : distance % interval;
        const a = moved > 0.001 ? Math.atan2(-dx, -dz) : p.angle;
        side *= -1;
        const width = p.mounted ? 0.127 : 0.062;
        for (const foot of landed ? [-1, 1] : [side]) {
          stamp(
            p.x + foot * width * Math.cos(a),
            p.z - foot * width * Math.sin(a),
            a,
            p.mounted,
            landed,
          );
        }
      }
    } else distance = 0;
    for (const m of marks)
      if (m.visible) {
        m.userData.life -= dt;
        m.material.opacity = Math.min(
          m.material.opacity,
          Math.max(0, m.userData.life * 0.35),
        );
        m.visible = m.userData.life > 0;
      }
    for (const wake of wakes)
      if (wake.visible) {
        const t = (wake.userData.age += dt);
        wake.scale.setScalar(0.12 + 1.12 * t);
        wake.material.opacity = 0.57 * Math.max(0, 1 - t);
        wake.visible = t < 1;
      }
    for (const b of bits)
      if (b.life > 0) {
        const obj = b.m;
        b.life -= dt;
        obj.visible = b.life > 0;
        const fade = Math.max(0, b.life / b.max);
        obj.position.addScaledVector(b.velocity, dt);
        obj.position.x += air.value.x * dt * (b.mist ? 0.24 : 0.085);
        obj.position.z += air.value.y * dt * (b.mist ? 0.24 : 0.085);
        b.velocity.y -= dt * (b.mist ? 1.45 : 5.5);
        if (b.mist) {
          obj.quaternion.copy(cam.quaternion);
          obj.scale.setScalar(0.35 + 0.85 * (1 - fade));
        } else obj.rotation.x += dt * 9;
        obj.material.opacity = fade * (b.mist ? 0.41 : 1);
      }
  };
}
