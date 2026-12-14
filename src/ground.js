import { terrainIndices } from "./assets/detail.js";
import { drift, contact, heading } from "./field.js";
import { climate } from "./climate.js";
import { strokes } from "./painted.js";
import * as T from "three";
import { noise, paint, mesh } from "./art.js";
import { height, road, shore } from "./world.js";
export function ground(scene, palette) {
  const tex = noise();
  const mat = paint(0xffffff, { roughness: 1 });
  mat.onBeforeCompile = (s) => {
    s.uniforms.tick = time;
    s.uniforms.contact = contact;
    s.uniforms.heading = heading;
    s.uniforms.sunlit = {
      get value() {
        return climate.day * (1 - climate.storm.value);
      },
    };
    s.uniforms.palette = { value: palette };
    s.uniforms.frost = climate.snow;
    s.uniforms.autumn = climate.autumn;
    s.uniforms.wet = climate.storm;
    s.vertexShader =
      "attribute vec2 paths; varying vec2 route; varying vec3 land;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n route=paths;land=position;",
      );
    s.fragmentShader =
      strokes +
      "uniform vec4 contact;uniform vec2 heading;uniform float tick,sunlit,frost,autumn,wet; varying vec2 route; varying vec3 land;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
 vec2 p=land.xz;
 float basin=wash(p*.037);
 vec3 strokesA=paintAt(p*.104+basin*.7);
 vec3 detail=paintAt(p*.38+vec2(wash(p*.27),wash(p*.21+43.))*.16);
 float broad=wash(p*.38+strokesA.r*.5);
 float grainy=(detail.g-.5)*1.5+(strokesA.g-.5)*1.34+(detail.r-.51)*.46;
 float edge=route.x+(broad-.5)*1.1+grainy*.45+strokesA.r*.45;
 vec3 moss=mix(vec3(.012,.054,.108),vec3(.075,.355,.224),smoothstep(.25,.77,strokesA.r*.46+broad*.28+basin*.26));
 moss=mix(moss,vec3(.18,.13,.27),.56*smoothstep(.56,.81,basin));
 vec3 dirt=mix(vec3(.145,.066,.088),vec3(.64,.361,.174),smoothstep(.20,.81,broad*.34+strokesA.r*.42+detail.r*.24));
 dirt*=1.-.17*smoothstep(.5,1.5,abs(edge-1.35));
 dirt+=vec3(.071,.052,.054)*smoothstep(.51,.79,detail.g);
 dirt=mix(dirt,vec3(.251,.201,.226),smoothstep(.68,.82,strokesA.r)*.8);
 vec3 n=vec3(0.,0.,broad);
 moss=mix(moss,vec3(.316,.141,.041)*(.42+n.b),autumn*.77);
 diffuseColor.rgb=mix(moss,dirt,1.-smoothstep(2.65,3.95,edge));
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.91,.318,.57),vec3(.99,.625,.077),autumn),smoothstep(.19,.8,detail.b)*smoothstep(.61,2.79,edge));
 diffuseColor.rgb*=1.-.32*wet;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.83,.95),frost*clamp(.45+smoothstep(1.6,4.2,edge)*.65+grainy*.2,0.,1.));
 diffuseColor.rgb*=max(.28,1.+grainy*(1.-.55*frost));
 diffuseColor.rgb*=mix(.51,1.,smoothstep(0.,2.,land.y));
 vec2 canopy=p+vec2(sin(tick*.86+p.x*.19),cos(tick*.54+p.y*.29))*.24;
 float leaves=wash(canopy*.31)*.49+wash(canopy*.89)*.34+wash(canopy*2.4)*.17;
 float dapple=smoothstep(.42,.67,leaves);
 diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.57,.66,.81),vec3(1.36,1.19,1.),dapple),sunlit);
 diffuseColor.rgb+=vec3(.066,.048,.017)*pow(dapple,5.)*sunlit;
 `,
      );
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      vec2 foot=land.xz-contact.xy;
      vec2 localFoot=vec2(dot(foot,vec2(heading.y,-heading.x)),dot(foot,heading));
      vec2 extent=mix(vec2(.19,.22),vec2(.27,.55),contact.w);
      vec2 ellipse=localFoot/extent;
      float shade=exp(-dot(ellipse,ellipse))*.77;
      vec2 heel=(abs(localFoot)-mix(vec2(.065,.02),vec2(.095,.286),contact.w))/vec2(.085,.145);
      shade+=.40*exp(-dot(heel,heel));
      outgoingLight*=1.-vec3(1.,.965,.85)*min(.93,shade)*exp(-contact.z*.82);
      #include <opaque_fragment>
    `,
    );
  };
  const tiles = [],
    levels = [1, 2, 4, 8].map((step) => terrainIndices(80, step));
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
      tiles.push({ g, x: i + 32, z: j + 32 });
      mesh(scene, g, mat).castShadow = false;
    }
  const time = {
    value: 0,
    focus(p) {
      for (const { g, x, z } of tiles) {
        const d = (p.x - x) ** 2 + (p.z - z) ** 2;
        g.setIndex(
          levels[d < 96 ** 2 ? 0 : d < 168 ** 2 ? 1 : d < 282 ** 2 ? 2 : 3],
        );
      }
    },
  };
  const water = paint(0x32ebea, {
    roughness: 0.43,
    transparent: true,
    opacity: 0.88,
  });
  water.onBeforeCompile = (s) => {
    s.uniforms.drift = drift;
    s.uniforms.grain = { value: tex };
    s.fragmentShader =
      "uniform sampler2D grain;uniform vec2 drift;\n" +
      s.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
 vec2 uvw=(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz).xz;
 float wave=texture2D(grain,uvw*.085-drift*.016).r+texture2D(grain,uvw*.16-drift*.024).r;
 normal=normalize(normal+vec3(dFdx(wave),dFdy(wave),0.)*1.6);
 float fresnel=pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);
 diffuseColor.rgb=mix(vec3(.006,.33,.36),vec3(.42,.65,1.),fresnel)+smoothstep(1.21,1.45,wave)*.58;
 `,
      );
  };
  mesh(
    scene,
    new T.PlaneGeometry(1560, 1560).rotateX(-Math.PI / 2),
    water,
  ).castShadow = false;
  return time;
}
