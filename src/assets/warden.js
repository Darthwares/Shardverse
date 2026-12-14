import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { mesh, paint, unlit, tube, texture } from "../art.js";
import { sets, hairs, skins, classes } from "../rpg/library.js";

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const library = new Map();
function source(name) {
  if (!library.has(name))
    library.set(
      name,
      loader.loadAsync(import.meta.env.BASE_URL + "wardens/" + name + ".glb"),
    );
  return library.get(name);
}

function embroidery(index) {
  const set = sets[index];
  const hex = (n) => "#" + n.toString(16).padStart(6, "0");
  return texture(512, (c) => {
    c.fillStyle = hex(set.cloth);
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = c.fillStyle = hex(set.trim);
    for (const x of [10, 24, 488, 502]) {
      c.lineWidth = x === 10 || x === 502 ? 7 : 2;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 512);
      c.stroke();
    }
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(16, 431);
    c.lineTo(256, 503);
    c.lineTo(496, 431);
    c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * i) / 3;
      c.save();
      c.translate(256, 227);
      c.rotate(a);
      c.beginPath();
      c.moveTo(0, -136);
      c.quadraticCurveTo(64, -68, 0, -21);
      c.quadraticCurveTo(-64, -68, 0, -136);
      c.stroke();
      c.fillRect(-3, -95, 6, 42);
      c.restore();
    }
    c.beginPath();
    c.arc(256, 227, 17, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 40; i++)
      c.fillRect(48 + ((i * 137) % 409), 365 + ((i * 23) % 65), 4, 4);
    const shade = c.createLinearGradient(0, 0, 512, 0);
    for (let i = 0; i <= 10; i++)
      shade.addColorStop(i / 10, i % 2 ? "#00062c70" : "#faf5d316");
    c.fillStyle = shade;
    c.fillRect(0, 0, 512, 512);
  });
}
const banners = [];
function outfit(source, animations, male) {
  const model = clone(source.scene),
    mixer = new T.AnimationMixer(model),
    bones = {};
  model.updateMatrixWorld(true);
  const parts = [];
  model.traverse((o) => {
    if (o.isBone) bones[o.name] = o;
    if (!o.isMesh) return;
    let parent = o.parent;
    while (!parent.name && parent.parent) parent = parent.parent;
    o.material = o.material.clone();
    o.castShadow = o.receiveShadow = true;
    if (o.isSkinnedMesh) {
      o.computeBoundingSphere();
      o.boundingSphere.radius += 1.25 / o.getWorldScale(new T.Vector3()).x;
    }
    // Isolate the green woven fabric in the source atlas. This preserves
    // leather grain, buckles, stitched borders and baked shading when dyed.
    if (o.material.name === "MI_Ranger" && o.material.map) {
      const dye = new T.Color();
      o.material.onBeforeCompile = (shader) => {
        shader.uniforms.clothDye = { value: dye };
        shader.fragmentShader =
          "uniform vec3 clothDye;\n" +
          shader.fragmentShader.replace(
            "#include <map_fragment>",
            `
          #include <map_fragment>
          float woven = smoothstep(0.005,0.045,sampledDiffuseColor.g-max(sampledDiffuseColor.r,sampledDiffuseColor.b));
          diffuseColor.rgb=mix(diffuseColor.rgb,clothDye*sampledDiffuseColor.g*3.25,woven);
        `,
          );
      };
      o.userData.dye = dye;
    }
    parts.push([parent.name, o, o.material]);
  });
  const motions = new Map(animations.map((a) => [a.name, mixer.clipAction(a)]));
  // Author attachments once in the bind pose, then preserve their local transform.
  const head = new T.Group(),
    chest = new T.Group(),
    shoulders = new T.Group();
  const headY = male ? 1.705 : 1.65;
  head.position.set(0, headY, 0);
  chest.position.set(0, male ? 1.5 : 1.437, -0.145);
  shoulders.position.set(0, male ? 1.5 : 1.437, 0);
  bones.Head.attach(head);
  bones.spine_03.attach(chest);
  bones.spine_03.attach(shoulders);
  const gold = paint(0xffcc68, { metalness: 0.41, roughness: 0.32 }),
    jewel = unlit(0x89ffff),
    skin = paint(0xffffff);
  const crown = new T.Group();
  head.add(crown);
  const diadem = new T.Group();
  head.add(diadem);
  const crest = new T.Group();
  shoulders.add(crest);
  const enamel = paint(0x20425c, { metalness: 0.3, roughness: 0.45 });
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI * i) / 3;
    const gem = mesh(
      diadem,
      new T.OctahedronGeometry(0.036),
      jewel,
      0.167 * Math.sin(angle),
      0.207,
      0.167 * Math.cos(angle),
    );
    gem.scale.y = i % 2 ? 1.4 : 2;
  }
  mesh(
    diadem,
    new T.TorusGeometry(0.166, 0.009, 6, 30),
    gold,
    0,
    0.185,
    0,
  ).rotation.x = Math.PI / 2;
  const plume = new T.Shape();
  plume.moveTo(-0.095, -0.02);
  plume.bezierCurveTo(-0.065, 0.071, 0.045, 0.052, 0.146, 0.108);
  plume.bezierCurveTo(0.117, 0.011, 0.054, -0.083, -0.095, -0.02);
  const wing = new T.ExtrudeGeometry(plume, {
    depth: 0.145,
    bevelThickness: 0.012,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 12,
  });
  wing.translate(0, 0, -0.073);
  for (const side of [-1, 1]) {
    const shoulder = new T.Group();
    crest.add(shoulder);
    shoulder.position.set(0.212 * side, -0.011, 0);
    shoulder.scale.x = side;
    for (let i = 0; i < 2; i++) {
      const layer = new T.Group();
      shoulder.add(layer);
      layer.position.set(i * 0.015, -i * 0.062, -i * 0.01);
      layer.scale.setScalar(1 - i * 0.135);
      mesh(layer, wing, enamel);
      for (const z of [-0.085, 0.085])
        tube(
          layer,
          gold,
          [
            [-0.092, -0.02, z, 0.007],
            [0.012, -0.029, z, 0.006],
            [0.092, 0.012, z, 0.006],
            [0.146, 0.108, z, 0.002],
          ],
          7,
          4,
        );
    }
    mesh(
      shoulder,
      new T.TorusGeometry(0.033, 0.008, 8, 24),
      gold,
      -0.024,
      0.008,
      0.094,
    ).scale.y = 1.35;
    mesh(
      shoulder,
      new T.SphereGeometry(0.031, 12, 10),
      jewel,
      -0.024,
      0.008,
      0.098,
    ).scale.set(0.83, 1.23, 0.7);
  }
  const ridge = new T.Group();
  shoulders.add(ridge);
  for (const s of [-1, 1]) {
    tube(
      head,
      skin,
      [
        [s * 0.065, -0.022, 0, 0.021],
        [s * 0.101, 0.003, -0.012, 0.022],
        [s * 0.176, 0.073, -0.058, 0.001],
      ],
      9,
      4,
    );
    mesh(
      head,
      new T.OctahedronGeometry(0.013),
      jewel,
      s * 0.094,
      -0.038,
      -0.003,
    ).scale.y = 1.62;
    tube(
      crown,
      gold,
      [
        [0, 0.058, 0.108, 0.006],
        [s * 0.073, 0.065, 0.078, 0.007],
        [s * 0.1, 0.04, -0.002, 0.003],
      ],
      7,
      4,
    );
    for (let i = 0; i < 3; i++) {
      const x = s * (0.176 + 0.044 * i);
      tube(
        ridge,
        gold,
        [
          [x, -0.015, -0.105, 0.018],
          [x * 1.14, 0.051, -0.094, 0.031],
          [x * 1.28, 0.162 - i * 0.027, -0.112, 0.001],
        ],
        7,
        3,
      );
    }
  }
  mesh(crown, new T.OctahedronGeometry(0.015), jewel, 0, 0.056, 0.112).scale.y =
    1.7;
  const focus = new T.Group();
  chest.add(focus);
  focus.position.set(0, -0.075, -0.068);
  const core = mesh(focus, new T.OctahedronGeometry(0.035), jewel);
  core.scale.y = 1.67;
  const halo = mesh(focus, new T.TorusGeometry(0.072, 0.007, 6, 32), gold);
  const cape = mesh(
    chest,
    new T.PlaneGeometry(1, 1, 12, 18),
    paint(0xffffff, { side: T.DoubleSide }),
  );
  const pos = cape.geometry.attributes.position,
    uv = cape.geometry.attributes.uv;
  cape.frustumCulled = false;
  function dress(h) {
    const tier = h.gear;
    const hide = h.hood || h.gear[0] === 1;
    diadem.visible = h.wraith === 2 || tier[0] === 4;
    crest.visible = !h.common && tier[1] !== 1;
    enamel.color.setHex(sets[tier[1]].cloth);
    crown.visible = !hide;
    crown.scale.y = 1 + tier[0] * 0.25;
    ridge.visible = !h.common && tier[1] >= 2;
    jewel.color.setHex(
      h.wraith
        ? [0x64ffff, 0xff8522, 0xb488ff, 0xff3592][h.variant % 4]
        : classes[h.job].color,
    );
    gold.color.setHex(sets[tier[1]].trim);
    focus.scale.setScalar(1 + tier[4] * 0.16);
    skin.color.set(skins[h.skin]);
    cape.material.map = banners[tier[3]] ??= embroidery(tier[3]);
    cape.visible = !h.common;
    cape.material.needsUpdate = true;
    for (const [name, o, m] of parts) {
      const hair = name.startsWith("Hair_");
      o.visible = true;
      if (hair)
        o.visible =
          !hide &&
          (male
            ? ["Hair_SimpleParted", "Hair_Buzzed", "Hair_SimpleParted"][h.cut]
            : ["Hair_Long", "Hair_Buns", "Hair_BuzzedFemale"][h.cut]) === name;
      if (name === "Hair_Beard") o.visible = male && h.cut === 2;
      if (name.includes("_Peasant_")) o.visible = !!h.common;
      if (name.includes("_Ranger_")) o.visible = !h.common;
      if (name.includes("Head_Hood")) o.visible = !!hide && !h.common;
      if (name.includes("Pauldr")) o.visible = !h.common && tier[1] !== 1;
      const slot = name.includes("Feet")
        ? 5
        : name.includes("Pauldr")
          ? 1
          : name.includes("Hood")
            ? 0
            : name.includes("Bracer")
              ? 4
              : 2;
      if (o.userData.dye) o.userData.dye.setHex(sets[tier[slot]].cloth);
      const body = m.name.includes("Regular") || name === "Face";
      const iris = name === "Eyes";
      m.color.set(
        iris
          ? [0x75fbff, 0xffb339, 0xb881ff, 0x7cff8d][h.eyes]
          : hair || name === "Eyebrows"
            ? hairs[h.hair]
            : body
              ? skins[h.skin]
              : [0xc8caff, 0xff91ac, 0x68ffdb, 0x9973ff, 0xffcd6c][tier[slot]],
      );
      m.color.multiplyScalar(body ? 2.25 : hair ? 2 : 1.2);
      if (h.wraith && !iris)
        m.color.set(
          body
            ? 0x384472
            : [0x68cdf4, 0xe87759, 0x7f7ada, 0xd290ff][h.variant % 4],
        );
      if (h.wraith && iris)
        m.color.set([0x64ffff, 0xff8522, 0xb488ff, 0xff3592][h.variant % 4]);
      m.emissive
        .copy(m.color)
        .multiplyScalar(iris ? (h.wraith ? 2.2 : 0.55) : body ? 0.07 : 0.017);
    }
  }
  // Layer secondary motion on the animated pose. Restore before the next
  // mixer tick because constant tracks may skip writes on subsequent frames.
  const offsets = [
    "Head",
    "spine_03",
    "thigh_l",
    "thigh_r",
    "calf_l",
    "calf_r",
    "lowerarm_l",
    "lowerarm_r",
  ].map((n) => [bones[n], bones[n].quaternion.clone()]);
  const q = new T.Quaternion(),
    from = new T.Vector3(),
    to = new T.Vector3(),
    rot = new T.Quaternion();
  function aim(bone, child, x, y, z) {
    // Move the requested direction from the saddle into the bone's parent frame.
    q.identity();
    for (let b = bone.parent; b && b !== model; b = b.parent)
      q.premultiply(b.quaternion);
    to.set(x, y, z).normalize().applyQuaternion(q.invert());
    from.copy(child.position).normalize().applyQuaternion(bone.quaternion);
    bone.quaternion.premultiply(rot.setFromUnitVectors(from, to));
  }
  let current,
    previous = 0;
  function pose(s) {
    for (const [b, base] of offsets) b.quaternion.copy(base);
    const dt = Math.min(0.095, Math.max(0.001, s.t - previous));
    previous = s.t;
    const name =
      s.pose ||
      (s.mounted
        ? "Sitting_Idle_Loop"
        : s.air > 0.1
          ? "Jump_Loop"
          : s.f > 0.7
            ? "Sprint_Loop"
            : s.f > 0.1
              ? "Jog_Fwd_Loop"
              : "Idle_Loop");
    const a = motions.get(name);
    if (current !== a) {
      const instant =
        !current ||
        name === "Sitting_Idle_Loop" ||
        current.getClip().name === "Sitting_Idle_Loop";
      if (instant) current?.stop();
      else current.fadeOut(0.15);
      a.reset().setEffectiveWeight(1).play();
      if (name === "Death01") {
        a.setLoop(T.LoopOnce, 1);
        a.clampWhenFinished = true;
      }
      if (!instant) a.fadeIn(0.15);
      current = a;
    }
    a.timeScale =
      (/Sprint|Jog|Walk/.test(name) ? s.reverse || 1 : 1) *
      (name === "Sprint_Loop" ? 1.2 : 1);
    mixer.update(dt);
    for (const [b, base] of offsets) base.copy(b.quaternion);
    // The source clips face +Z. Centre the pelvis on the actual saddle.
    if (s.mounted) {
      const hip = bones.pelvis.position;
      model.position.set(
        hip.x,
        0.094 - hip.z + 0.022 * s.f * Math.sin(s.phase),
        -hip.y + 0.105,
      );
      bones.spine_03.rotateX(-0.17 + 0.17 * s.f + 0.14 * (s.pat || 0));
      for (const side of ["l", "r"]) {
        const sign = side === "l" ? 1 : -1;
        aim(
          bones["thigh_" + side],
          bones["calf_" + side],
          0.286 * sign,
          -0.198,
          0.24,
        );
        aim(
          bones["calf_" + side],
          bones["foot_" + side],
          0.055 * sign,
          -0.42,
          -0.135,
        );
        aim(
          bones["lowerarm_" + side],
          bones["hand_" + side],
          -0.063 * sign,
          -0.06,
          0.282,
        );
      }
    } else model.position.set(0, 0.044, 0);
    bones.Head.rotateY((s.look || 0) * 0.28);
    if (diadem.visible) {
      diadem.rotation.y = s.t * 0.59;
      diadem.position.y = 0.018 * Math.sin(s.t * 2.5);
    }
    cape.rotation.x = s.mounted ? -0.39 - 0.12 * s.f : -0.22 - s.f * 0.24;
    halo.rotation.y = 0.26 * Math.sin(s.t * 1.3);
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i) - 0.5,
        w = 1 - uv.getY(i),
        fold = Math.cos(u * 30 + w * 0.55);
      pos.setXYZ(
        i,
        u * (0.46 + w * 0.22) + Math.sin(s.t * 3 + w * 4) * w * 0.027,
        -w * ((s.mounted ? 0.7 : 0.96) - Math.abs(u) * 0.21),
        -0.03 -
          0.025 * fold -
          w * (s.mounted ? 0.65 : 0.17 + s.f * 0.44) -
          Math.sin(w * 5 + s.t * 4) * 0.04 * w,
      );
    }
    pos.needsUpdate = true;
    cape.geometry.computeVertexNormals();
  }
  model.rotation.y = Math.PI;
  return { model, pose, dress, bones };
}
export function warden() {
  const root = new T.Group(),
    loaded = [];
  let active,
    revision = 0;
  const rig = {
    root,
    bones: {},
    ready: null,
    cast: false,
    release: 0,
    dress(h) {
      const which = h.body === 1 ? 1 : 0;
      const id = ++revision;
      function apply(look) {
        if (id !== revision) return;
        if (active !== look) {
          root.clear();
          root.add(look.model);
          active = look;
          rig.bones = look.bones;
        }
        active.dress(h);
      }
      if (loaded[which]) {
        apply(loaded[which]);
        return;
      }
      rig.ready = Promise.all([
        source(which ? "male" : "female"),
        source("motions"),
      ]).then(([g, a]) => {
        const look = (loaded[which] ??= outfit(g, a.animations, !!which));
        apply(look);
      });
    },
    update(s) {
      if (!active) return;
      let pose = s.pose;
      if (!s.mounted && !pose) {
        if (rig.release > 0) pose = "Spell_Simple_Shoot";
        else if (rig.cast) pose = "Spell_Simple_Idle_Loop";
        else if (s.f < 0.05 && !s.air && s.gesture?.(10, 4) > 0.4)
          pose = "Idle_FoldArms_Loop";
      }
      rig.release = Math.max(0, rig.release - (s.dt || 0.02));
      active.pose({ ...s, pose });
    },
  };
  return rig;
}
export const wardenPack = {
  author: "Quaternius and Shardverse",
  usage: "CC0 model sources · public/wardens/CREDITS.md",
  items: [{ id: "actors/warden@1", title: "Veilwarden", create: warden }],
};
