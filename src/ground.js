import * as T from "three";
import { noise, paint, mesh } from "./art.js";
import { height, road, shore } from "./world.js";
export function ground(scene) {
  const tex = noise();
  const mat = paint(0xffffff, { roughness: 1 });
  mat.onBeforeCompile = (s) => {
    s.uniforms.grain = { value: tex };
    s.vertexShader =
      "attribute vec2 paths; varying vec2 route; varying vec3 land;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n route=paths;land=position;",
      );
    s.fragmentShader =
      "uniform sampler2D grain; varying vec2 route; varying vec3 land;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
 vec3 n=texture2D(grain,land.xz*.075).rgb;
 vec3 f=texture2D(grain,land.xz*.38).rgb;
 float grainy=(n.g-.5)*1.6+(f.g-.5)*.85+(n.r-.47)*1.25;
 float edge=route.x+(n.b-.5)*1.7+grainy*.38;
 vec3 moss=mix(vec3(.012,.042,.082),vec3(.055,.34,.225),smoothstep(.19,.78,n.b));
 vec3 dirt=mix(vec3(.18,.082,.10),vec3(.56,.35,.21),smoothstep(.15,.84,n.r+f.g*.26));
 dirt*=1.-.24*smoothstep(.7,1.5,abs(edge-1.35));
 diffuseColor.rgb=mix(moss,dirt,1.-smoothstep(2.65,3.95,edge));
 diffuseColor.rgb*=max(.28,1.+grainy);
 diffuseColor.rgb*=mix(.51,1.,smoothstep(0.,2.,land.y));
 `,
      );
  };
  for (let i = -320; i < 320; i += 64)
    for (let j = -320; j < 320; j += 64) {
      const g = new T.PlaneGeometry(64, 64, 80, 80)
        .rotateX(-Math.PI / 2)
        .translate(i + 32, 0, j + 32);
      const a = g.attributes.position,
        b = [];
      for (let k = 0; k < a.count; k++) {
        let x = a.getX(k),
          z = a.getZ(k);
        a.setY(k, height(x, z));
        b.push(road(x, z), shore(x, z));
      }
      g.setAttribute("paths", new T.Float32BufferAttribute(b, 2));
      g.computeVertexNormals();
      mesh(scene, g, mat).castShadow = false;
    }
  const time = { value: 0 };
  const water = paint(0x32ebea, {
    roughness: 0.27,
    transparent: true,
    opacity: 0.88,
  });
  water.onBeforeCompile = (s) => {
    s.uniforms.t = time;
    s.uniforms.grain = { value: tex };
    s.fragmentShader =
      "uniform sampler2D grain;uniform float t;\n" +
      s.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
 vec2 uvw=(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz).xz;
 float wave=texture2D(grain,uvw*.085+vec2(t*.009,t*.005)).r+texture2D(grain,uvw*.16-vec2(.008*t,.012*t)).r;
 normal=normalize(normal+vec3(dFdx(wave),dFdy(wave),0.)*1.6);
 float fresnel=pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);
 diffuseColor.rgb=mix(vec3(.006,.33,.36),vec3(.42,.65,1.),fresnel)+smoothstep(1.21,1.45,wave)*.58;
 `,
      );
  };
  mesh(
    scene,
    new T.PlaneGeometry(600, 600).rotateX(-Math.PI / 2),
    water,
  ).castShadow = false;
  return time;
}
