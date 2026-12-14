import { bake, scatterCells } from "./assets/detail.js";
import { climate as c } from "./climate.js";
import { horizon } from "./horizon.js";
import * as T from "three";
import {
  group,
  mesh,
  paint,
  unlit,
  oval,
  tube,
  glow,
  haze,
  v,
  batch,
  texture,
} from "./art.js";
import { height, clearing, road, radius, random, TAU } from "./world.js";
const { sin, cos } = Math;
export function sky(scene, objects, time) {
  const r = random(451);
  scene.background = new T.Color(0x907dda);
  scene.fog = new T.Fog(0x938edb, -42, 925);
  const storm = horizon(scene);
  const day = { value: 1 },
    dusk = { value: 0 };
  const hemi = new T.HemisphereLight(0xd5d4ff, 0x8564b9, 1.21);
  const sun = new T.DirectionalLight(0xffefd2, 2.83);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -34,
    right: 34,
    bottom: -34,
    top: 34,
    near: 1,
    far: 310,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.00009;
  sun.shadow.normalBias = 0.016;
  sun.shadow.radius = 3.25;
  const rim = new T.DirectionalLight(0x6becff, 1.45);
  rim.position.set(-0.4, 0.28, -0.8);
  scene.add(hemi, sun, sun.target, rim);
  const vault = group(scene);
  vault.scale.setScalar(8);
  const skyDome = mesh(
    vault,
    new T.SphereGeometry(173, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: { day, dusk, storm },
      depthWrite: false,
      vertexShader:
        "varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 dir;
 uniform float day,dusk,storm;
 void main(){
 vec3 d=normalize(dir);float h=max(0.,d.y);
 float k=smoothstep(0.,.68,h);
 vec3 sky=mix(mix(vec3(.062,.043,.19),vec3(.003,.003,.029),k),mix(vec3(.55,.75,1.),vec3(.051,.186,.61),k),day);
 sky=mix(sky,mix(vec3(1.,.44,.29),vec3(.115,.047,.46),k),dusk*.94);
 sky=mix(sky,vec3(.33,.42,.67)*(.32+.68*day)*(1.-k*.62),storm*.85);
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  skyDome.castShadow = false;
  skyDome.renderOrder = -1;
  const moon = mesh(
    vault,
    new T.SphereGeometry(8, 48, 32),
    new T.MeshBasicMaterial({ color: 0xfffbe1, fog: false }),
    -47,
    21,
    -126,
  );
  moon.castShadow = false;
  const halo = glow(vault, 0xffcffa, -47, 21, -125, 106, 0.83);
  const stars = [];
  for (let i = 0; i < 2300; i++) {
    const a = r() * TAU,
      b = r() * 1.4;
    stars.push(132 * sin(a) * cos(b), 132 * sin(b), 132 * cos(a) * cos(b));
  }
  const pts = new T.BufferGeometry();
  pts.setAttribute("position", new T.Float32BufferAttribute(stars, 3));
  vault.add(
    new T.Points(
      pts,
      new T.PointsMaterial({
        size: 2.2,
        map: haze(),
        transparent: true,
        fog: false,
        depthWrite: false,
      }),
    ),
  );
  const starlight = vault.children.at(-1).material;
  const wisps = [];
  for (let i = 0; i < 2; i++) {
    const orb = group(scene);
    const point = new T.PointLight(i ? 0x51ffe5 : 0xffc041, 1.8, 4.9, 1.7);
    orb.add(point);
    glow(orb, point.color, 0, 0, 0, 0.93, 0.71);
    oval(orb, unlit(0xffffdb), 0, 0, 0, 0.023, 0.025, 0.023).castShadow = false;
    wisps.push({ orb, point });
  }
  const lights = [],
    lanterns = [],
    iron = paint(0x372041),
    gold = paint(0xd99549),
    flame = unlit(0xffeda4);
  for (let i = 0; i < 4; i++) {
    const light = new T.PointLight(0xff9745, 38, 9, 1.7);
    if (i === 0) {
      light.castShadow = true;
      light.shadow.autoUpdate = false;
      light.shadow.mapSize.set(512, 512);
      light.shadow.camera.near = 0.12;
      light.shadow.camera.far = 9;
      light.shadow.bias = -0.00065;
      light.shadow.normalBias = 0.013;
      light.shadow.radius = 2.2;
    }
    lights.push(light);
    scene.add(light);
  }
  function lamp(x, z, rot) {
    if (clearing(x, z)) return;
    const y = height(x, z),
      g = group(scene, x, y, z);
    objects.add(x, z, 0.86);
    g.rotation.y = rot;
    tube(g, iron, [
      [0, -0.65, 0, 0.28],
      [0, 0.4, 0, 0.19],
      [0, 2.6, 0, 0.092],
      [0.18, 3.43, 0, 0.068],
      [0.74, 3.6, 0, 0.052],
      [1.02, 3.36, 0, 0.02],
    ]);
    for (const h of [0.32, 0.6, 2.43, 2.6, 3.17])
      oval(
        g,
        gold,
        h > 3 ? 0.093 : 0,
        h,
        0,
        h < 1 ? 0.241 : 0.129,
        0.06,
        h < 1 ? 0.24 : 0.13,
      );
    tube(g, gold, [
      [0.93, 3.51, 0, 0.02],
      [0.93, 3.06, 0, 0.02],
    ]);
    const bulb = group(g, 0.93, 2.76, 0);
    oval(bulb, flame, 0, 0, 0, 0.18, 0.34, 0.18);
    for (const sign of [-1, 1])
      tube(
        bulb,
        gold,
        [
          [0, 0.21 * sign, 0, 0.227],
          [0, 0.32 * sign, 0, 0.1],
          [0, 0.5 * sign, 0, 0.004],
        ],
        8,
      );
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      tube(
        bulb,
        iron,
        [
          [0.162 * sin(a), -0.26, 0.162 * cos(a), 0.017],
          [0.204 * sin(a), 0, 0.204 * cos(a), 0.014],
          [0.162 * sin(a), 0.26, 0.162 * cos(a), 0.017],
        ],
        5,
      );
    }
    glow(bulb, 0xff973b, 0, 0, 0, 3.8, 0.79);
    glow(bulb, 0xffc75a, 0, 0, 0, 1.45, 1);
    // The point light sits inside the lantern glass.
    bulb.traverse((part) => {
      part.castShadow = false;
    });
    lanterns.push({ g, p: bulb.getWorldPosition(v()) });
    bake(g);
  }
  for (let i = 0; i < 32; i++) {
    const a = (-i * TAU) / 32 - 0.026,
      side = i % 2 === 0 ? 1 : -1,
      d = radius(a) + side * 4.65;
    lamp(cos(a) * d, sin(a) * d, -a + (side > 0 ? Math.PI : 0));
  }
  lamp(174.4, -13, 0.1);
  // Luminous caps grow in colonies along the trails.
  const caps = [],
    stems = [],
    motes = [];
  for (let i = 0; i < 1700; i++) {
    const a = r() * TAU,
      d = radius(a) + (r() > 0.5 ? 1 : -1) * (3.85 + 14 * r());
    const cx = cos(a) * d,
      cz = sin(a) * d;
    for (let k = 0; k < 7; k++) {
      const x = cx + r() * 2,
        z = cz + r() * 2,
        y = height(x, z),
        s = 0.064 + r() ** 3 * 0.245;
      if (clearing(x, z) || y < 0 || road(x, z) < 3.42) continue;
      caps.push([
        x,
        y + s * 1.34,
        z,
        s,
        s * 0.64,
        s,
        r() * TAU,
        new T.Color(i % 3 ? 0x46fff9 : 0xff94fd),
        r() * 0.42,
      ]);
      stems.push([x, y + 0.51 * s, z, s * 0.22, s * 1.48, s * 0.22, 0]);
    }
    motes.push(cx, height(cx, cz) + r() * 3 + 0.6, cz);
  }
  const capCells = scatterCells(
    scene,
    new T.SphereGeometry(1, 7, 3, 0, TAU, 0, 1.78),
    paint(0xffffff, { emissive: 0x244553 }),
    caps,
    176,
  );
  const stemCells = scatterCells(
    scene,
    new T.CylinderGeometry(0.86, 1, 1, 5),
    paint(0xb7aafc),
    stems,
    87,
  );
  const spores = new T.BufferGeometry();
  spores.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      caps.map(([x, y, z]) => [x, y + 0.05, z]).flat(),
      3,
    ),
  );
  scene.add(
    new T.Points(
      spores,
      new T.PointsMaterial({
        size: 0.81,
        color: 0x66efff,
        map: haze(),
        blending: T.AdditiveBlending,
        opacity: 0.55,
        transparent: true,
        depthWrite: false,
      }),
    ),
  );
  const particles = new T.BufferGeometry();
  particles.setAttribute("position", new T.Float32BufferAttribute(motes, 3));
  const specks = new T.PointsMaterial({
    size: 0.43,
    map: haze(),
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    color: 0xffe878,
  });
  specks.onBeforeCompile = (s) => {
    s.uniforms.t = time;
    s.vertexShader =
      "uniform float t;\n" +
      s.vertexShader
        .replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n transformed+=vec3(sin(t*.61+position.z),.54*cos(t*.81+position.x),cos(t+position.x));",
        )
        .replace(
          "gl_PointSize = size;",
          "gl_PointSize=size*(.62+.4*sin(t*1.8+position.z));",
        );
  };
  scene.add(new T.Points(particles, specks));
  const shafts = new T.MeshBasicMaterial({
    map: texture(256, (c, s, r) => {
      for (let x = 0; x < s; x++) {
        const g = c.createLinearGradient(0, 0, 0, s);
        const a =
          Math.sin((Math.PI * x) / s) ** 3 *
          (0.55 + r() * 0.07 + 0.1 * Math.sin(x * 0.17));
        for (const [t, f] of [
          [0, 0],
          [0.45, 1],
          [1, 0],
        ])
          g.addColorStop(t, "rgba(255,255,255," + a * f + ")");
        c.fillStyle = g;
        c.fillRect(x, 0, 1, s);
      }
    }),
    color: 0xffdbff,
    transparent: true,
    opacity: 0.135,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const rays = [];
  for (let i = 0; i < 145; i++) {
    const a = (i * TAU) / 145,
      d = radius(a) + r() * 24 - 12,
      x = d * cos(a),
      z = d * sin(a);
    for (let j = 0; j < 3; j++)
      rays.push([
        x + j * 1.72,
        height(x, z) + 8,
        z,
        r() * 5 + 1,
        29,
        1,
        0.52,
        undefined,
        -0.15,
        -0.5,
      ]);
  }
  batch(scene, new T.PlaneGeometry(), shafts, rays, false);
  return (p, lite = false) => {
    capCells(p);
    stemCells(p);
    vault.position.copy(p);
    const angle = ((c.hour - 6) * TAU) / 24;
    day.value = c.day;
    dusk.value = c.dusk;
    storm.value = c.storm.value;
    const bright = c.day,
      cloud = c.storm.value;
    const mix = (out, night, noon, twilight) =>
      out
        .set(night)
        .lerp(new T.Color(noon), bright)
        .lerp(new T.Color(twilight), c.dusk);
    mix(scene.fog.color, 0x364276, 0x92b6ea, 0xbb8ed4).lerp(
      new T.Color(0x708ab6),
      cloud * 0.32,
    );
    scene.fog.far = 940 - 95 * cloud;
    mix(hemi.color, 0x9799ff, 0xe2f1ff, 0xffd8ee);
    hemi.intensity = 0.62 + 0.95 * bright;
    sun.intensity = (0.52 + 2.38 * bright) * (1 - 0.72 * cloud);
    rim.intensity = 0.63 + 0.52 * bright;
    mix(sun.color, 0xa3c4ff, 0xfff3d2, 0xffb177);
    const dir = v(
      -0.51 * Math.cos(angle),
      Math.abs(Math.sin(angle)) + 0.16,
      -0.74 + 0.4 * Math.abs(Math.sin(angle)),
    ).normalize();
    sun.position.copy(p).addScaledVector(dir, 145);
    moon.position.copy(dir).multiplyScalar(132);
    halo.position.copy(moon.position);
    halo.material.opacity = 0.8 * (1 - cloud);
    moon.visible = cloud < 0.8;
    starlight.opacity = (1 - bright) * (1 - cloud);
    shafts.opacity = (0.014 + 0.038 * bright) * (1 - cloud);
    lights.forEach((l, i) => {
      l.intensity =
        (42 - 17 * bright) *
        (1 +
          0.065 * sin(time.value * 6.4 + i * 3.5) +
          0.032 * cos(time.value * 11.8));
    });
    wisps.forEach(({ orb, point }, i) => {
      const t = time.value * 0.8 + i * Math.PI;
      const a = Math.atan2(p.z, p.x) + 0.033 * sin(t * 0.36);
      const d = radius(a) + 3.6 * cos(t * 0.41 + i);
      const x = cos(a) * d,
        z = sin(a) * d;
      orb.position.set(x, height(x, z) + 0.76 + 0.52 * sin(t * 1.84), z);
      point.intensity = (1.34 + 0.62 * sin(t * 3)) * (1.7 - bright);
    });
    sun.target.position.copy(p);
    for (const item of lanterns) {
      item.d = p.distanceToSquared(item.p);
      item.g.visible = item.d < 32500;
    }
    lanterns.sort((a, b) => a.d - b.d);
    const nearest = lanterns[0];
    // Distant lanterns have stationary casters. Reuse their cube shadow
    // until a new lantern takes over or the rider enters the pool of light.
    lights[0].shadow.needsUpdate =
      nearest.d < (lite ? 6.2 : 13) ** 2 ||
      !lights[0].position.equals(nearest.p);
    lights.forEach((l, i) => l.position.copy(lanterns[i].p));
  };
}
