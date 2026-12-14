import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

const animals = {
  stag: 1.05,
  deer: 0.71,
  wolf: 0.48,
  horse: 0.9,
  koi: 0.16,
  dragon: 3.8,
  bat: 0.24,
  bird: 0.21,
};
const folk = {
  ranger: 0.82,
  mage: 0.84,
  rogue: 0.81,
  knight: 0.84,
  "skeleton-minion": 0.84,
  "skeleton-warrior": 1.02,
  "skeleton-mage": 1.1,
};
const cache = new Map();
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export const creatures = Object.keys({ ...animals, ...folk });
export const clipPack = {
  author: "Quaternius and Kay Lousberg",
  usage: "CC0 1.0 • See public/actors/CREDITS.md",
  items: creatures.map((key) => ({
    id: "visitors/" + key + "@1",
    title: key.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    create: () => visitor(key),
  })),
};
// Refresh SkinnedMesh.bindMatrixInverse before measuring vertices. Several
// rigs store a centimetre-to-metre conversion on both mesh and armature.
export function fitVisitor(model, height) {
  model.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(model, true),
    center = box.getCenter(new T.Vector3());
  const factor = height / Math.max(0.001, box.max.y - box.min.y);
  model.position.sub(center).multiplyScalar(factor);
  model.position.y += height * 0.5;
  model.scale.multiplyScalar(factor);
  model.updateMatrixWorld(true);
}
export function visitor(key) {
  if (!creatures.includes(key)) throw Error("Unknown visitor");
  const root = new T.Group();
  let mixer,
    clips = [],
    current;
  const scale = animals[key] ?? folk[key];
  function play(walking, running = false) {
    const next =
      (running
        ? clips.find((a) => /gallop|running/i.test(a.getClip().name))
        : null) ??
      (walking
        ? clips.find((a) => /walk/i.test(a.getClip().name))
        : clips.find((a) => /idle|normal/i.test(a.getClip().name))) ??
      clips[0];
    if (next && current !== next) {
      current?.fadeOut(0.24);
      current = next;
      next.reset().fadeIn(0.24).play();
    }
  }
  if (!cache.has(key))
    cache.set(
      key,
      loader.loadAsync(
        (import.meta.env?.BASE_URL ?? "./") + "actors/" + key + ".glb",
      ),
    );
  const ready = cache
    .get(key)
    .then((g) => {
      const model = clone(g.scene);
      fitVisitor(model, scale);
      model.traverse((m) => {
        if (m.isMesh) {
          // Keep a conservative animation envelope, including in each
          // shadow pass. Static meshes can use Three's default bounds.
          if (m.isSkinnedMesh) {
            m.computeBoundingSphere();
            m.boundingSphere.radius +=
              scale / m.getWorldScale(new T.Vector3()).x;
          }
          m.castShadow = m.receiveShadow = true;
        }
      });
      if (key === "dragon") {
        // Warm reflected light for the rider-facing side under the root arch.
        model.traverse((o) => {
          if (!o.isMesh) return;
          o.material = o.material.clone();
          if (o.material.emissive) {
            o.material.emissive.copy(o.material.color).multiplyScalar(0.43);
            o.material.emissive.add(new T.Color(0x27152f));
          }
        });
      }
      root.add(model);
      mixer = new T.AnimationMixer(model);
      clips = g.animations.map((a) => mixer.clipAction(a));
      play(false);
      mixer.update(Math.random() * 2);
    })
    .catch(() => {
      const fallback = new T.Mesh(
        new T.OctahedronGeometry(scale * 0.4),
        new T.MeshStandardMaterial({ color: 0x8fccee }),
      );
      fallback.position.y = scale * 0.5;
      root.add(fallback);
      console.warn("Could not load visitor", key);
    });
  return {
    root,
    ready,
    height: scale,
    tick(dt, walking = false, running = false) {
      play(walking, running);
      mixer?.update(dt);
    },
  };
}
