import * as T from "three";
import { group, glow, mesh, unlit, v } from "../art.js";
import { surface, footing } from "../world.js";
import { TAU } from "../math.js";
export function spells(scene) {
  const dome = mesh(
    scene,
    new T.IcosahedronGeometry(0.73, 2),
    new T.MeshBasicMaterial({
      wireframe: true,
      transparent: true,
      opacity: 0.21,
      depthWrite: false,
    }),
  );
  dome.castShadow = dome.receiveShadow = false;
  dome.visible = false;
  const bursts = [];
  function ring(color) {
    const mat = new T.MeshBasicMaterial({
      color,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.89,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const m = mesh(
      scene,
      new T.RingGeometry(0.88, 1, 48).rotateX(-Math.PI / 2),
      mat,
    );
    m.castShadow = m.visible = false;
    m.userData.base = m.geometry.attributes.position.clone();
    return m;
  }
  function place(m, x, z, r) {
    m.visible = true;
    if (m.userData.x === x && m.userData.z === z && m.userData.r === r) return;
    Object.assign(m.userData, { x, z, r });
    const a = m.geometry.attributes.position,
      b = m.userData.base;
    m.position.set(x, 0, z);
    for (let i = 0; i < a.count; i++) {
      const u = b.getX(i) * r,
        w = b.getZ(i) * r;
      a.setXYZ(i, u, Math.max(0, surface(x + u, z + w)) + 0.042, w);
    }
    a.needsUpdate = true;
    m.geometry.computeBoundingSphere();
  }
  const crystal = new T.OctahedronGeometry(1),
    scratch = new T.Object3D();
  function burst(p, ev, tint) {
    tint = new T.Color(tint);
    if (ev.kind === "heal") tint.lerp(new T.Color(0xffeba9), 0.45);
    if (ev.kind === "stun") tint.lerp(new T.Color(0xcd84ff), 0.48);
    const base = group(scene),
      orb = glow(base, tint, 0, 0, 0, 1.68, 0.94);
    const material = unlit(tint);
    material.transparent = true;
    material.depthWrite = false;
    material.blending = T.AdditiveBlending;
    const sparks = new T.InstancedMesh(crystal, material, 54);
    sparks.frustumCulled = false;
    base.add(sparks);
    const at = (pt) =>
      v(
        pt.x,
        footing(pt.x, pt.z) +
          (pt.model === "dragon" ? 2.6 : ev.kind === "impact" ? 0.16 : 0.6),
        pt.z,
      );
    const circle = ring(tint);
    bursts.push({
      base,
      orb,
      sparks,
      circle,
      start: at(p),
      end: at(ev.target),
      age: ev.kind === "impact" ? 0.265 : 0,
      kind: ev.kind,
      scale: ev.radius ?? (ev.i === 3 ? 1.6 : 1),
    });
  }
  const charge = group(scene);
  const heart = glow(charge, 0xffffff, 0, 0.72, 0, 1.25, 0.65);
  const stars = Array.from({ length: 12 }, () =>
    mesh(charge, crystal, unlit(0xffffff)),
  );
  function update(dt, t, p, c, tint) {
    charge.visible = !!c.casting;
    if (c.casting) {
      charge.position.set(p.x, footing(p.x, p.z), p.z);
      const rise = 1 - c.casting.left / c.casting.duration;
      heart.material.color.setHex(tint);
      heart.material.opacity = 0.15 + 0.48 * rise;
      for (const [i, s] of stars.entries()) {
        const angle = (i * TAU) / 12 + t * 4;
        const r = 0.66 - rise * 0.48;
        s.position.set(
          Math.sin(angle) * r,
          0.15 + rise * 0.55 + 0.17 * Math.cos(angle * 3 + t),
          Math.cos(angle) * r,
        );
        s.material.color.setHex(tint);
        s.scale.set(0.013, 0.035 + rise * 0.02, 0.013);
      }
    }
    dome.visible = c.ward > 0;
    dome.position.set(p.x, footing(p.x, p.z) + 0.42, p.z);
    dome.rotation.y = t;
    dome.material.color.setHex(tint);
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i],
        { base, orb, sparks, circle, scale } = b;
      b.age += dt;
      const life = b.age;
      if (life > 1) {
        base.removeFromParent();
        circle.removeFromParent();
        circle.material.dispose();
        circle.geometry.dispose();
        orb.material.dispose();
        sparks.material.dispose();
        sparks.dispose();
        bursts.splice(i, 1);
        continue;
      }
      const fly = Math.min(1, life * 3.8),
        wave = Math.max(0, (life - 0.263) * 1.35);
      base.position.lerpVectors(b.start, b.end, fly);
      base.position.y +=
        Math.sin(fly * Math.PI) * (b.kind === "stun" ? 2.25 : 0.84);
      orb.material.opacity = 1 - wave;
      orb.scale.setScalar(scale * (1.24 + Math.sin(Math.PI * wave) * 2.5));
      if (wave > 0) {
        place(
          circle,
          b.end.x,
          b.end.z,
          0.14 +
            Math.sqrt(wave) *
              (b.kind === "nova"
                ? 4
                : b.kind === "impact"
                  ? scale
                  : 1.42 * scale),
        );
        circle.material.opacity = 1 - wave;
      }
      sparks.material.opacity = 1 - wave;
      for (let j = 0; j < 54; j++) {
        const a = (TAU * j) / 27 + life * 3,
          rad = (0.12 + wave * (0.4 + (j % 7) * 0.18)) * scale;
        const y =
          b.kind === "heal" || b.kind === "ward"
            ? wave * 1.5 - 0.37
            : Math.sin(j * 17) * wave + Math.sin(a * 3) * 0.15;
        if (b.kind === "stun") {
          const angle = j * 2.4 + life * 8;
          scratch.position.set(
            Math.cos(angle) * (0.31 + wave * 0.32),
            wave * j * 0.047 - 0.2,
            Math.sin(angle) * (0.31 + wave * 0.32),
          );
        } else if (b.kind === "impact") {
          scratch.position.set(
            Math.cos(a) * rad * 0.68,
            Math.sin(wave * Math.PI) * (0.18 + (j % 6) * 0.23),
            Math.sin(a) * rad * 0.68,
          );
        } else if (b.kind === "nova") {
          const r = wave * (2.4 + (j % 4) * 0.5);
          scratch.position.set(
            Math.cos(a) * r,
            Math.sin(wave * Math.PI) * 0.52,
            Math.sin(a) * r,
          );
        } else scratch.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
        scratch.scale
          .set(0.029, 0.029, 0.11 * (1 - wave) + 0.04)
          .multiplyScalar(scale);
        scratch.rotation.set(a, a * 2, life * 6);
        scratch.updateMatrix();
        sparks.setMatrixAt(j, scratch.matrix);
      }
      sparks.instanceMatrix.needsUpdate = true;
    }
  }
  return { ring, place, burst, update };
}
