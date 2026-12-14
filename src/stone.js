import * as T from "three";
import { noise, paint } from "./art.js";
import { climate } from "./climate.js";

// Distort a bevelled silhouette, then paint in world space. Neighboring
// boulders share strata, with no UV seam or repeated decal around their edges.
export function outcrop() {
  const geo = new T.DodecahedronGeometry(1, 1);
  const a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i);
    const bulge =
      1 +
      0.102 * Math.sin(5 * x + 3 * z) * Math.cos(6 * y - 4 * x) +
      0.04 * Math.sin(z * 13 + y * 8);
    const edge =
      Math.pow(Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), -0.47) * bulge;
    a.setXYZ(i, (x + 0.084 * y) * edge, y * edge, z * edge);
  }
  geo.computeVertexNormals();
  const mat = paint(0xffffff, { roughness: 0.86, flatShading: true });
  const texture = noise();
  mat.onBeforeCompile = (s) => {
    s.uniforms.mineral = { value: texture };
    s.uniforms.snow = climate.snow;
    s.uniforms.rain = climate.storm;
    s.vertexShader =
      "varying vec3 ledge;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      ledge=(instanceMatrix*vec4(position,1.)).xyz;
    `,
      );
    s.fragmentShader =
      `
      varying vec3 ledge;
      uniform sampler2D mineral;
      uniform float rain,snow;
      vec3 grainAt(vec3 p, vec3 weights){
        return texture2D(mineral,p.yz).rgb*weights.x
          +texture2D(mineral,p.zx).rgb*weights.y
          +texture2D(mineral,p.xy).rgb*weights.z;
      }
    ` +
      s.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
      vec3 face=normalize((vec4(normal,0.)*viewMatrix).xyz);
      vec3 weights=pow(abs(face),vec3(4.));
      weights/=dot(weights,vec3(1.));
      vec3 rock=grainAt(ledge*.095,weights);
      vec3 grit=grainAt(ledge*.71,weights);
      float seam=ledge.y*2.9+ledge.x*.79-ledge.z*.43+rock.r*4.+grit.r*.33;
      float vein=1.-smoothstep(.01,.11+fwidth(seam),abs(fract(seam*.48)-.5));
      float flecks=smoothstep(.66,.83,grit.g);
      float cracks=smoothstep(.032,.13,abs(fract(seam)-.32));
      float moss=smoothstep(.49,.65,rock.b*.61+grit.g*.23+.32*face.y);
      vec3 slate=diffuseColor.rgb*(.45+rock.b*.68+grit.g*.62)*mix(.41,1.,cracks);
      slate+=vec3(.17,.21,.24)*(vein*rock.b+flecks*.55);
      vec3 lichen=mix(vec3(.014,.067,.063),vec3(.19,.4,.139),grit.r*grit.g*2.1);
      diffuseColor.rgb=mix(slate,lichen,moss);
      diffuseColor.rgb*=1.-.31*rain;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.86,1.),snow*smoothstep(.34,.87,face.y+rock.g*.34));
      roughnessFactor=mix(.92,.32,rain*(1.-moss));
      float relief=grit.r*.09+rock.g*.18+.046*cracks;
      normal=normalize(normal+vec3(-dFdx(relief),-dFdy(relief),0.)*4.);
    `,
      );
  };
  return { geo, mat };
}
