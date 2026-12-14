import * as T from "three";

// Map-space air velocity, integrated drift, and a short history of ground contact.
// Shared by weather, water, trails, canopy and understory. X east, Z south.
export const contact = { value: new T.Vector4() };
export const heading = { value: new T.Vector2() };
const count = 9;
export const air = { value: new T.Vector2(1, 0) };
export const drift = { value: new T.Vector2() };
const contacts = {
  value: Array.from({ length: count }, () => new T.Vector4(0, 0, 0, 0)),
};
let previous = -1,
  slot = 0;
export function advanceField(
  t,
  dt,
  storm,
  player,
  facing = 0,
  speedOnGround = 0,
) {
  contact.value.set(
    player.x,
    player.z,
    player.lift || 0,
    player.mounted ? 1 : 0,
  );
  heading.value.set(
    Math.sin(player.angle + facing),
    Math.cos(player.angle + facing),
  );
  const direction =
    -0.58 + 0.74 * Math.sin(0.057 * t) + 0.23 * Math.sin(0.15 * t);
  const speed =
    (1.36 + 0.48 * Math.sin(0.88 * t) + 0.26 * Math.sin(1.4 * t)) *
    (1 + 1.45 * storm);
  air.value.set(Math.cos(direction) * speed, Math.sin(direction) * speed);
  drift.value.addScaledVector(air.value, dt);
  const samples = contacts.value;
  if (Math.hypot(player.x - samples[slot].x, player.z - samples[slot].y) > 4) {
    for (const sample of samples) sample.w = 0;
    previous = -1;
  }
  for (const sample of samples) sample.w = Math.max(0, sample.w - dt);
  if (t - previous > 0.068) {
    slot = (slot + 1) % count;
    previous = t;
  }
  // Let the last moving sample decay naturally when the rider stops.
  if (speedOnGround < 0.1 || player.lift > 0.38) return;
  samples[slot].set(
    player.x,
    player.z,
    player.mounted ? 0.94 : 0.64,
    Math.min(0.55, 0.31 + speedOnGround * 0.034),
  );
}

export function sway(shader, layer) {
  const tree = layer === "tree",
    fern = layer === "fern";
  Object.assign(shader.uniforms, { air, drift, contacts });
  shader.vertexShader =
    `
  uniform vec2 air,drift;
  uniform vec4 contacts[${count}];
  ` +
    shader.vertexShader.replace(
      "#include <project_vertex>",
      `
    vec2 center=instanceMatrix[3].xz;
    vec2 delta=center-drift*3.4;
    float gust=.61+.30*sin(dot(delta,vec2(.51,-.34)))+.13*sin(dot(delta,vec2(1.47,.55)));
    float amount=${tree ? "uv.y*.23" : fern ? "max(position.y,0.)*.14" : "uv.y*.092"};
    vec2 offset=air*gust*amount;
    ${
      tree
        ? ""
        : `
      if(distance(center,cameraPosition.xz)<36.){
        float bend=0.;
        vec2 away=vec2(0.);
        for(int i=0;i<${count};i++){
          vec4 stamp=contacts[i];
          vec2 diff=center-stamp.xy;
          float radius=max(.01,stamp.z);
          float k=(1.-smoothstep(.025,radius,length(diff)))*smoothstep(.0,.48,stamp.w);
          if(k>bend){
            bend=k;
            away=(diff+vec2(.01,.007))/max(.09,length(diff));
          }
        }
        float flex=${fern ? "clamp(position.y*1.45,0.,1.)" : "uv.y*(1.-.68*smoothstep(1.35,3.,length(instanceMatrix[1].xyz)))"};
        float flutter=.68+.32*sin(24.*bend+center.x+center.y);
        offset+=away*min(.14,.17*length(instanceMatrix[1].xyz))*bend*flutter*flex;
      }
    `
    }
    // Transform world wind back through each plant's yaw and scale.
    vec2 axisX=instanceMatrix[0].xz, axisZ=instanceMatrix[2].xz;
    transformed.x+=dot(axisX,offset)/max(.001,dot(axisX,axisX));
    transformed.z+=dot(axisZ,offset)/max(.001,dot(axisZ,axisZ));
    #include <project_vertex>
  `,
    );
}
