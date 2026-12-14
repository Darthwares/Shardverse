import * as T from "three";
import { sweep } from "../art.js";
import { clamp, smooth } from "../math.js";

// Coordinates are metres. The rig root stays separate from the moving bones,
// so it can be reparented onto another actor's socket without rebinding.
export function armature(name) {
  const root = new T.Group();
  root.name = name;
  const bones = [],
    skins = [],
    joints = new Map();
  function joint(parent, id, x = 0, y = 0, z = 0) {
    if (joints.has(id)) throw new Error("Duplicate bone " + id);
    const bone = new T.Bone();
    bone.name = id;
    bone.position.set(x, y, z);
    parent.add(bone);
    joints.set(id, bone);
    bones.push(bone);
    return bone;
  }
  // Sweep one continuous mesh through a limb. Across each joint the adjacent
  // bones share a smooth band of influence instead of intersecting rigid pieces.
  function skin(material, chain, profile, axis = "y", width = 0.105) {
    root.updateMatrixWorld(true);
    const geometry = sweep(profile, 18, 4);
    const position = geometry.getAttribute("position");
    const indices = [],
      weights = [];
    const direction = Math.sign(
      chain.at(-1).getWorldPosition(new T.Vector3())[axis] -
        chain[0].getWorldPosition(new T.Vector3())[axis],
    );
    const thresholds = chain.map(
      (b) => direction * b.getWorldPosition(new T.Vector3())[axis],
    );
    const point = new T.Vector3();
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(chain[0].matrixWorld);
      const d = point[axis] * direction;
      let k = 1;
      while (k + 1 < chain.length && d > thresholds[k] + width) k++;
      const w = smooth(thresholds[k] - width, thresholds[k] + width, d);
      indices.push(bones.indexOf(chain[k - 1]), bones.indexOf(chain[k]), 0, 0);
      weights.push(1 - w, w, 0, 0);
    }
    geometry.applyMatrix4(chain[0].matrixWorld);
    geometry.setAttribute("skinIndex", new T.Uint16BufferAttribute(indices, 4));
    geometry.setAttribute(
      "skinWeight",
      new T.Float32BufferAttribute(weights, 4),
    );
    const mesh = new T.SkinnedMesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    skins.push(mesh);
    root.add(mesh);
    return mesh;
  }
  function bind() {
    root.updateMatrixWorld(true);
    const skeleton = new T.Skeleton(bones);
    for (const mesh of skins) mesh.bind(skeleton, root.matrixWorld);
    return { root, skeleton, skins, bones: Object.fromEntries(joints) };
  }
  return { root, joint, skin, bind };
}

// Plane of motion is local YZ, forward is -Z. Clamp unreachable targets to
// the two-link chain's reach. A signed pole selects the knee's bend direction.
export function solveLeg(knee, ankle, down, back, pole = 1) {
  const a = knee.position.length(),
    b = ankle.position.length();
  const d = clamp(
    Math.hypot(down, back),
    Math.abs(a - b) + 0.001,
    a + b - 0.001,
  );
  const bend =
    pole * Math.acos(clamp((d * d - a * a - b * b) / (2 * a * b), -1, 1));
  const thigh =
    Math.atan2(back, down) -
    Math.atan2(b * Math.sin(bend), a + b * Math.cos(bend));
  const upper = Math.atan2(knee.position.z, -knee.position.y) - thigh;
  const lower =
    Math.atan2(ankle.position.z, -ankle.position.y) - thigh - bend - upper;
  return { upper, lower };
}
