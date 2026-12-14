import * as T from "three";
import { mesh, paint, glow, unlit, noise } from "../art.js";
import { random } from "../math.js";
import { bake } from "./detail.js";

let turbulence;
// Layered, curved sheets give parallax through the logs. Both layers and
// the rising cinders use the same clock as the light on the nearby masonry.
export function hearth(_ctx, { seed = 76 } = {}) {
  const root = new T.Group(),
    r = random(seed);
  const char = paint(0x28191f, { roughness: 0.96 }),
    ember = unlit(0xff5720),
    ash = paint(0x703924);
  for (let i = 0; i < 35; i++) {
    const coal = mesh(
      root,
      new T.DodecahedronGeometry(0.12),
      i % 4 === 0 ? ember : char,
      (r() - 0.5) * 1.77,
      0.04,
      r() * 0.68 - 0.34,
    );
    coal.scale.set(1, 0.3 + r() * 0.64, 0.72);
    coal.rotation.y = r() * 6;
  }
  for (let j = 0; j < 5; j++) {
    const log = mesh(
      root,
      new T.CylinderGeometry(0.12, 0.14, 1.52 - j * 0.067, 9),
      j % 2 ? char : ash,
      0,
      0.135 + 0.065 * j,
      j % 2 ? 0.14 : -0.14,
    );
    log.rotation.set(0.21 * j, (j % 2 ? 1 : -1) * 0.38, 1.44 + 0.05 * j, "YXZ");
    log.updateMatrix();
    for (let i = 0; i < 9; i++) {
      const m = mesh(
        root,
        new T.CylinderGeometry(0.139, 0.139, 0.006 + r() * 0.04, 9),
        i % 3 ? char : ember,
      );
      m.position.set(0, r() * 1.2 - 0.6, 0).applyMatrix4(log.matrix);
      m.rotation.copy(log.rotation);
    }
  }
  bake(root);
  const tick = { value: 0 };
  const sheet = new T.PlaneGeometry(2.18, 1.98, 12, 1);
  const pos = sheet.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, -0.23 * pos.getX(i) ** 2);
  const material = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    forceSinglePass: true,
    uniforms: { tick, field: { value: (turbulence ??= noise()) } },
    vertexShader: `
   varying vec2 st;
   varying float seed;
   void main(){
    st=uv;seed=instanceMatrix[3].z*11.;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
    fragmentShader: `
   uniform sampler2D field;
   uniform float tick;
   varying vec2 st;
   varying float seed;
   void main(){
    float t=tick+seed;
    float h=st.y;
    vec2 p=vec2(st.x*1.24,h*.54-t*.39);
    vec3 broad=texture2D(field,p*.55+seed).rgb;
    float x=st.x+(.026+.094*h)*sin(h*6.-3.8*t)+h*(broad.r-.5)*.52;
    vec3 fine=texture2D(field,vec2(x*.91,h*.83-t*.62)+broad.rb*.23).rgb;
    float fuel=1.-smoothstep(.28,.52,abs(x-.5));
    float tongue=.18*sin(22.*x+2.55*t)+.12*cos(x*38.-t*3.8);
    float heat=(.56+tongue+(fine.r-.5)*1.86+(broad.b-.5)*.61)*fuel-h;
    float alpha=smoothstep(-.065,.036,heat)*smoothstep(0.,.087,h)*(1.-smoothstep(.78,1.,h));
    if(alpha<.005)discard;
    vec3 flame=mix(vec3(1.,.043,.002),vec3(1.,.45,.016),smoothstep(0.,.29,heat));
    flame=mix(flame,vec3(1.,.98,.54),smoothstep(.26,.62,heat));
    gl_FragColor=vec4(flame,alpha*.93);
    #include <colorspace_fragment>
   }`,
  });
  const sheets = new T.InstancedMesh(sheet, material, 3);
  for (let i = 0; i < 3; i++) {
    const m = new T.Object3D();
    m.scale.set(1 - i * 0.082, 1 - i * 0.18, 1);
    m.position.set((i - 1) * 0.04, 0.08 + m.scale.y, (i - 1) * 0.24);
    m.rotation.y = (i - 1) * 0.18;
    m.updateMatrix();
    sheets.setMatrixAt(i, m.matrix);
  }
  root.add(sheets);
  const sparks = new T.BufferGeometry();
  const coords = new Float32Array(42 * 3);
  for (let i = 0; i < coords.length; i++) coords[i] = r();
  sparks.setAttribute("position", new T.BufferAttribute(coords, 3));
  const motes = new T.Points(
    sparks,
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      uniforms: { tick },
      vertexShader: `
  uniform float tick;
  varying float light;
  void main(){
   float age=fract(position.z+tick*(.41+position.y*.47));
   vec3 p=vec3((position.x-.5)*1.51+.12*sin(7.*age+15.*position.y),.38+age*(1.34+position.y*.76),.18+.25*position.z);
   light=(1.-age)*(.7+.3*sin(37.*age));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   gl_PointSize=clamp((8.+13.*position.y)*length(modelMatrix[0].xyz)/gl_Position.w,1.,8.);
  }`,
      fragmentShader: `
   varying float light;
   void main(){
    gl_FragColor=vec4(1.,.64,.21,(1.-smoothstep(.1,.5,distance(gl_PointCoord,vec2(.5))))*light);
   }`,
    }),
  );
  motes.frustumCulled = false;
  motes.renderOrder = 3;
  root.add(motes);
  const halo = glow(root, 0xff6919, 0, 0.72, 0.48, 3.42, 0.6);
  return {
    root,
    update(t) {
      tick.value = t + seed;
      const wave =
        0.93 +
        0.085 * Math.sin(t * 7.1) +
        0.048 * Math.cos(t * 14.36) +
        0.045 * Math.sin(t * 19.1);
      halo.material.opacity = 0.61 * wave;
      return wave;
    },
  };
}
