import { sway } from "./field.js";
import * as T from "three";
import { batch, color, merge } from "./art.js";
import { herbarium, plant as p } from "./botany.js";
import { climate } from "./climate.js";
import { height, road, clearing, random, TAU } from "./world.js";

const { sin, cos } = Math;
export const detailRange = 91;

function leaves(map, fine) {
  const mat = new T.MeshLambertMaterial({
    map,
    side: T.DoubleSide,
    alphaTest: 0.28,
  });
  mat.customProgramCacheKey = () => (fine ? "wildflowers" : "thickets");
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      frost: climate.snow,
      autumn: climate.autumn,
    });
    s.vertexShader =
      `
    attribute float species;
    attribute vec2 grade;
    varying float tips;
    ` +
      s.vertexShader
        .replace(
          "#include <uv_vertex>",
          `
      #include <uv_vertex>
      vMapUv=(vec2(mod(species,4.),3.-floor(species*.25))+.025+uv*.95)*.25;
      tips=uv.y;
    `,
        )
        .replace(
          "#include <begin_vertex>",
          `
      #include <begin_vertex>
      vec2 root=instanceMatrix[3].xz;
      vec2 horizontal = (mat3(instanceMatrix)*position).xz;
      transformed.y+=dot(horizontal,grade)*(1.-uv.y)/length(instanceMatrix[1].xyz);

      ${fine ? `transformed*=1.-smoothstep(53.,${detailRange}.,distance(cameraPosition.xz,root));` : ""}
    `,
        );
    sway(s, "herb");
    s.fragmentShader = s.fragmentShader.replace(
      "#include <alphatest_fragment>",
      `
      // Thin the nearest foliage where the chase camera passes through it.
      float visibility=smoothstep(.24,1.28,length(vViewPosition));
      if(visibility<1. && fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984)))>visibility)discard;
      #include <alphatest_fragment>
    `,
    );
    // Share a soft upward normal across the blades so crossing planes don't flash when the sun moves.
    s.fragmentShader =
      `uniform float frost,autumn; varying float tips;\n` +
      s.fragmentShader.replace(
        "#include <normal_fragment_begin>",
        `
      #include <normal_fragment_begin>
      normal=normalize(viewMatrix[1].xyz+.16*normalize(vNormal));
      float lightness=dot(diffuseColor.rgb,vec3(.27,.55,.18));
      float bloom=smoothstep(.25,.77,max(diffuseColor.r,diffuseColor.b)-diffuseColor.g);
      diffuseColor.rgb=mix(diffuseColor.rgb,lightness*vec3(1.83,.85,.23),autumn*.87);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.85,1.)*(.17+1.9*lightness),frost*smoothstep(.05,.87,tips));
      totalEmissiveRadiance+=diffuseColor.rgb*(.048+bloom*.39*(1.-frost));
    `,
      );
  };
  return mat;
}

function clump(count) {
  return merge(
    Array.from({ length: count }, (_, k) =>
      new T.PlaneGeometry(1, 1)
        .translate(0, 0.5, 0)
        .rotateX(0.13 + 0.12 * (k % 2))
        .translate(0, 0, -0.095)
        .rotateY((k * TAU) / count + (k % 2) * 0.22),
    ),
  );
}
function scatter(parent, shape, mat, items) {
  if (!items.length) return;
  const geo = shape.clone();
  geo.setAttribute(
    "species",
    new T.InstancedBufferAttribute(
      Uint8Array.from(items, (item) => item[10]),
      1,
    ),
  );
  // Tilt the base of the wide cutouts to meet sloped banks, keeping tips upright.
  const slopes = new Float32Array(items.length * 2);
  items.forEach(([x, , z, width], i) => {
    if (width < 1.25) return;
    const step = width * 0.36;
    slopes[i * 2] = (height(x + step, z) - height(x - step, z)) / (2 * step);
    slopes[i * 2 + 1] =
      (height(x, z + step) - height(x, z - step)) / (2 * step);
  });
  geo.setAttribute("grade", new T.InstancedBufferAttribute(slopes, 2));
  batch(parent, geo, mat, items, false);
}
function sprout(list, x, y, z, size, width, angle, shade, species, tilt = 0) {
  list.push([
    x,
    y,
    z,
    width,
    size,
    width,
    angle,
    color(0xffffff).multiplyScalar(shade),
    tilt,
    0,
    species,
  ]);
}

// Patch boundaries meander across tile edges. Neighboring plants share a palette.
function patch(x, z) {
  return (
    sin(x * 0.26 + cos(z * 0.31)) +
    cos(z * 0.38 + sin(x * 0.11)) +
    sin(0.67 * x + 0.44 * z) * 0.48
  );
}
export function meadow(list, x, y, z, h, choice, shade, angle) {
  const f = patch(x, z);
  let kind = f < -0.83 ? p.fescue : f > 0.93 ? p.meadow : p.bent;
  if (choice < 0.12) kind = f > 0 ? p.hosta : p.silver;
  else if (choice > 0.91) kind = f > 0 ? p.oats : p.moss;
  if (y < 1.1) kind = choice < 0.62 ? p.rush : p.cattail;
  const w = h * (kind === p.moss ? 2.9 : kind === p.oats ? 1.23 : 1.75);
  sprout(
    list,
    x,
    y - 0.1,
    z,
    h * (kind === p.moss ? 0.6 : 1),
    w,
    angle,
    0.66 + 0.68 * shade,
    kind,
  );
}
export function wildflowers(list, x, y, z, h, angle, choice) {
  const kind =
    choice < 0.21 ? p.star : sin(0.2 * x + 0.36 * z) > 0 ? p.lupine : p.rose;
  sprout(list, x, y - 0.05, z, h * 1.39, h * 1.08, angle, 1.37, kind);
}

function pond() {
  const pad = new T.CircleGeometry(1, 18, 0.18, TAU - 0.36).rotateX(
    -Math.PI / 2,
  );
  const petals = [];
  for (let j = 0; j < 12; j++) {
    const inner = j >= 7;
    petals.push(
      new T.SphereGeometry(1, 6, 4)
        .scale(0.22, 0.095, 0.52)
        .rotateX(inner ? -0.99 : -0.45)
        .translate(0, inner ? 0.48 : 0.27, inner ? 0.23 : 0.46)
        .rotateY(j * 2.4),
    );
  }
  const lotus = merge(petals);
  const green = new T.MeshLambertMaterial({ side: T.DoubleSide });
  const silk = new T.MeshLambertMaterial({
    emissive: 0xdb518d,
    emissiveIntensity: 0.74,
  });
  return (root, pads, blooms) => {
    batch(root, pad, green, pads, false);
    batch(root, lotus, silk, blooms, false);
  };
}
function raft(x, z, r, pads, blooms) {
  for (let i = 0; i < 12; i++) {
    const a = r() * TAU,
      d = Math.sqrt(r()) * 3.9,
      u = x + d * cos(a),
      v = z + d * sin(a) * 0.65;
    if (height(u, v) > -0.18) continue;
    const size = 0.31 + r() * 0.62;
    pads.push([
      u,
      0.045 + r() * 0.034,
      v,
      size,
      1,
      size * 0.86,
      a,
      color(r() < 0.5 ? 0x369878 : 0x23716a).multiplyScalar(0.76 + r() * 0.55),
    ]);
    if (i % 4 === 0)
      blooms.push([
        u,
        0.087,
        v,
        size * 0.58,
        size * 0.66,
        size * 0.58,
        a,
        color(i ? 0xff85dc : 0xffdeb7),
      ]);
  }
}

export function understory() {
  const r = random(81245),
    map = herbarium(),
    fine = leaves(map, true),
    coarse = leaves(map, false);
  const herbs = clump(3),
    shrubs = clump(5),
    water = pond();
  return (root, lush, i, j, small) => {
    const patches = [],
      pads = [],
      blooms = [];
    for (let k = 0; k < 325; k++) {
      const x = i + r() * 40,
        z = j + r() * 40,
        y = height(x, z),
        d = road(x, z);
      if (clearing(x, z, 2) || d < 3.6) continue;
      const f = patch(x, z);
      if (y < -0.38) {
        // Leave the shrine's bright reflection and the open sea clear.
        if (
          x > -239 &&
          Math.hypot(x - 115, z + 58) > 21 &&
          k < (y > -3 ? 19 : 5) &&
          f > -0.5
        )
          raft(x, z, r, pads, blooms);
        continue;
      }
      const shade = 0.73 + r() * 0.57;
      if (y < 0.78) {
        sprout(
          patches,
          x,
          y - 0.12,
          z,
          1.16 + r() * 1.48,
          1.55 + r() * 1.74,
          r() * TAU,
          shade,
          r() < 0.55 ? p.rush : p.cattail,
        );
        continue;
      }
      const size = 0.65 + r() * 0.65;
      if (d < 5.7 || k >= 153) {
        const kind =
          f < -0.65
            ? p.fescue
            : f > 0.87
              ? p.oats
              : r() < 0.42
                ? p.moss
                : p.bent;
        const h = size * (kind === p.moss ? 0.55 : 0.98);
        sprout(patches, x, y - 0.14, z, h, 2.33 * size, r() * TAU, shade, kind);
        if (k < 78 || (f > 1.2 && k < 235))
          wildflowers(patches, x, y, z, size, r() * TAU, r());
        continue;
      }
      // Irregular drifts of woody plants, with taller stands away from the trail.
      const tall = d > 10 && f > 0.15 && k < 45;
      const h = size * (tall ? 2.7 + r() * 1.98 : 1.09 + r() * 0.98);
      const kind =
        f < -0.99 ? p.plum : f < 0 ? p.laurel : f > 0.97 ? p.azalea : p.myrtle;
      sprout(
        patches,
        x,
        y - h * 0.19,
        z,
        h,
        h * (1.35 + 0.78 * r()),
        r() * TAU,
        shade,
        kind,
      );
      if (tall) {
        for (let n = 0; n < 3; n++) {
          const a = r() * TAU,
            u = x + cos(a) * h * 0.62,
            v = z + sin(a) * h * 0.62;
          const b = height(u, v);
          if (b > 0 && road(u, v) > 5 && !clearing(u, v, 2))
            sprout(
              patches,
              u,
              b - 0.36,
              v,
              h * 0.66,
              h * 0.93,
              a,
              shade * (0.87 + r() * 0.37),
              n ? kind : p.laurel,
            );
        }
      }
    }
    scatter(root, shrubs, coarse, patches);
    scatter(lush, herbs, fine, small);
    water(root, pads, blooms);
  };
}
