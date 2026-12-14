import * as T from "three";
import { batch, merge, mesh } from "../art.js";

// Keep a single position/normal set. All four edges retain every sample at
// every level, so even a coarse tile matches a full-resolution neighbour.
export function terrainIndices(n, step) {
  const indices = [],
    at = (x, z) => z * (n + 1) + x;
  for (let z = 0; z < n; z += step)
    for (let x = 0; x < n; x += step) {
      const u = x + step,
        w = z + step;
      if (step === 1 || (x && z && u < n && w < n)) {
        indices.push(
          at(x, z),
          at(x, w),
          at(u, z),
          at(x, w),
          at(u, w),
          at(u, z),
        );
        continue;
      }
      const mid = at(x + step / 2, z + step / 2);
      const edge = (ax, az, bx, bz, border) => {
        const count = border ? step : 1;
        let a = at(ax, az);
        for (let k = 1; k <= count; k++) {
          const b = at(
            ax + ((bx - ax) * k) / count,
            az + ((bz - az) * k) / count,
          );
          indices.push(mid, a, b);
          a = b;
        }
      };
      edge(x, z, x, w, x === 0);
      edge(x, w, u, w, w === n);
      edge(u, w, u, z, u === n);
      edge(u, z, x, z, z === 0);
    }
  return new T.Uint16BufferAttribute(indices, 1);
}

// Split long ribbons of props into bounded groups instead of submitting
// every object along a road when one corner of it enters the frustum.
export function scatterCells(
  scene,
  geometry,
  material,
  items,
  range,
  shadows = false,
) {
  const cells = new Map(),
    width = 52;
  for (const item of items) {
    const x = Math.floor(item[0] / width),
      z = Math.floor(item[2] / width);
    const key = x + "," + z;
    if (!cells.has(key))
      cells.set(key, { x: (x + 0.5) * width, z: (z + 0.5) * width, list: [] });
    cells.get(key).list.push(item);
  }
  for (const cell of cells.values()) {
    cell.mesh = batch(scene, geometry, material, cell.list, shadows);
    delete cell.list;
  }
  const limit = (range + width * 0.71) ** 2;
  return (p) => {
    for (const cell of cells.values())
      cell.mesh.visible = (cell.x - p.x) ** 2 + (cell.z - p.z) ** 2 < limit;
  };
}

// Only bake rigid meshes. Sprites, lights, transparent effects and animated
// descendants live outside the batches. Preserve the local root transform.
export function bake(root) {
  const sets = new Map();
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const remove = [];
  root.traverse((o) => {
    if (
      !o.isMesh ||
      o.isSkinnedMesh ||
      o.isInstancedMesh ||
      o.material.transparent ||
      Array.isArray(o.material) ||
      o.userData.dynamic
    )
      return;
    const key = [o.material.id, o.castShadow, o.receiveShadow].join("/");
    if (!sets.has(key)) sets.set(key, { source: o, geometries: [] });
    const g = o.geometry.clone();
    if (!o.material.vertexColors) g.deleteAttribute("color");
    if (!g.index)
      g.setIndex(
        Array.from({ length: g.attributes.position.count }, (_, i) => i),
      );
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld));
    sets.get(key).geometries.push(g);
    remove.push(o);
  });
  for (const part of remove) part.removeFromParent();
  for (const { source, geometries } of sets.values()) {
    const item = mesh(
      root,
      geometries.length === 1 ? geometries[0] : merge(geometries),
      source.material,
    );
    item.castShadow = source.castShadow;
    item.receiveShadow = source.receiveShadow;
    item.updateMatrix();
    item.matrixAutoUpdate = false;
  }
}
