import * as T from "three";
import { texture } from "./art.js";

// RGB stores broad washes, dry brush highlights and tiny leaf accents.
// The texture is a palette of marks. It never repeats on a grid in the world.
export function swatches() {
  const tex = texture(1024, (c, s, r) => {
    c.fillStyle = "#828000";
    c.fillRect(0, 0, s, s);
    for (let layer = 0; layer < 4; layer++) {
      const size = [149, 46, 12, 8][layer];
      const count = [1350, 6500, 25000, 610][layer];
      for (let i = 0; i < count; i++) {
        const x = r() * s,
          y = r() * s,
          w = size * (0.32 + r()),
          h = w * (0.12 + r() * 0.3);
        const angle =
          Math.sin(y * 0.013) * 0.51 + Math.cos(0.011 * x) * 0.75 + r() * 0.74;
        const shade = 30 + r() * 195;
        c.save();
        c.translate(x, y);
        c.rotate(angle);
        c.globalAlpha = [0.53, 0.42, 0.38, 0.93][layer];
        c.fillStyle =
          layer === 3
            ? "#b4baff"
            : "rgb(" +
              (layer === 0 ? shade : 116 + shade * 0.12) +
              "," +
              (layer === 0 ? 126 : shade) +
              ",0)";
        c.beginPath();
        c.moveTo(-w, 0);
        c.quadraticCurveTo(-0.27 * w, -h, w, -0.13 * h);
        c.lineTo(0.67 * w, 0);
        c.quadraticCurveTo(w * 0.42, h, -w, 0);
        c.fill();
        if (layer === 3 || i % 5 === 0) {
          c.globalAlpha = layer === 3 ? 0.84 : 0.26;
          c.strokeStyle = layer === 3 ? "#ffc78a" : "#efed00";
          c.lineWidth = layer === 3 ? 0.91 : 1.44;
          c.beginPath();
          c.moveTo(-w, 0);
          c.quadraticCurveTo(0, -0.47 * h, w * 0.62, -0.18 * h);
          c.stroke();
        }
        c.restore();
      }
    }
  });
  tex.colorSpace = T.NoColorSpace;
  tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping;
  return tex;
}
export const strokes = `
uniform sampler2D palette;
vec2 hash2(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
 q+=dot(q,q.yzx+19.19);
 return fract((q.xx+q.yz)*q.zy);
}
float wash(vec2 p){
 vec2 k=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash2(k).x,hash2(k+vec2(1,0)).x,u.x),
 mix(hash2(k+vec2(0,1)).x,hash2(k+vec2(1)).x,u.x),u.y);
}
vec3 dab(vec2 p,vec2 cell,vec2 dx,vec2 dy){
 vec2 seed=hash2(cell);
 float angle=seed.x*6.28318;
 mat2 rot=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
 vec2 uv=.5+(seed-.5)*.24+.26*rot*(p-cell);
 return textureGrad(palette,uv,.26*rot*dx,.26*rot*dy).rgb;
}
vec3 paintAt(vec2 p){
 vec2 cell=floor(p),k=fract(p),dx=dFdx(p),dy=dFdy(p);
 k=smoothstep(.06,.94,k);
 return mix(mix(dab(p,cell,dx,dy),dab(p,cell+vec2(1,0),dx,dy),k.x),
 mix(dab(p,cell+vec2(0,1),dx,dy),dab(p,cell+vec2(1),dx,dy),k.x),k.y);
}
`;
