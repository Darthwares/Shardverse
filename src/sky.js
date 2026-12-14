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
import { height, road, radius, random, TAU } from "./world.js";
const { sin, cos } = Math;
export function sky(scene, objects, time) {
  const r = random(451);
  scene.background = new T.Color(0x907dda);
  scene.fog = new T.FogExp2(0x6860c4, 0.017);
  const hemi = new T.HemisphereLight(0xd5d4ff, 0x8564b9, 1.21);
  const sun = new T.DirectionalLight(0xffefd2, 2.83);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -34,
    right: 34,
    bottom: -34,
    top: 34,
    near: 1,
    far: 146,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.00027;
  sun.shadow.normalBias = 0.044;
  sun.shadow.radius = 2;
  const rim = new T.DirectionalLight(0x6becff, 1.45);
  rim.position.set(-0.4, 0.28, -0.8);
  scene.add(hemi, sun, sun.target, rim);
  const vault = group(scene);
  const skyDome = mesh(
    vault,
    new T.SphereGeometry(173, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        "varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 dir;
 void main(){
 vec3 d=normalize(dir);float h=max(0.,d.y);
 vec3 dusk=mix(vec3(.21,.106,.61),vec3(.026,.018,.24),smoothstep(.01,.49,h));
 dusk+=vec3(.39,.18,.22)*exp(-5.*abs(h-.045));
 gl_FragColor=vec4(dusk,1.);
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
  glow(vault, 0xffcffa, -47, 21, -125, 106, 0.83);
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
        size: 0.31,
        map: haze,
        transparent: true,
        fog: false,
        depthWrite: false,
      }),
    ),
  );
  const lights = [],
    lanterns = [],
    iron = paint(0x372041),
    gold = paint(0xd99549),
    flame = unlit(0xffeda4);
  for (let i = 0; i < 4; i++) {
    const light = new T.PointLight(0xff9745, 38, 9, 1.7);
    lights.push(light);
    scene.add(light);
  }
  function lamp(x, z, rot) {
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
    lanterns.push({ g, p: bulb.getWorldPosition(v()) });
  }
  for (let i = 0; i < 32; i++) {
    const a = (-i * TAU) / 32 - 0.026,
      side = i % 2 === 0 ? 1 : -1,
      d = radius(a) + side * 4.65;
    lamp(cos(a) * d, sin(a) * d, -a + (side > 0 ? Math.PI : 0));
  }
  lamp(175.2, -10, 0.1);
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
      if (y < 0 || road(x, z) < 3.42) continue;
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
  batch(
    scene,
    new T.SphereGeometry(1, 8, 4, 0, TAU, 0, 1.78),
    paint(0xffffff, { emissive: 0x244553 }),
    caps,
    false,
  );
  batch(
    scene,
    new T.CylinderGeometry(0.86, 1, 1, 5),
    paint(0xb7aafc),
    stems,
    false,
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
        size: 1.25,
        color: 0x66efff,
        map: haze,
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
    size: 0.89,
    map: haze,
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
  return (p) => {
    vault.position.copy(p);
    sun.position.copy(p).add(v(32, 54, -26));
    sun.target.position.copy(p);
    for (const item of lanterns) {
      item.d = p.distanceToSquared(item.p);
      item.g.visible = item.d < 10000;
    }
    lanterns.sort((a, b) => a.d - b.d);
    lights.forEach((l, i) => l.position.copy(lanterns[i].p));
  };
}
