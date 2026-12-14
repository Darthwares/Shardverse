import * as T from "three";
import { mesh, group, haze } from "./art.js";
import { smooth, clamp } from "./math.js";

// An actor pair shares a motion clock, not a skeleton. Each rig can be swapped
// independently. The rider's own pelvis drives both seated and on-foot poses.
export function actors(
  scene,
  mount,
  character,
  { interior = () => false, metres = 1, footing = () => 0 } = {},
) {
  const root = group(scene);
  root.add(mount.root);
  root.scale.setScalar(1 / metres);
  const rider = character.root;
  mount.saddle.add(rider);
  const shadow = mesh(
    root,
    new T.PlaneGeometry(2.3, 3.8).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      map: haze(),
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      color: 0x08091d,
    }),
    0,
    0.06,
    0,
  );
  shadow.castShadow = false;

  let idle = 0,
    impact = 1,
    reverse = 1;
  const probe = new T.Vector3();
  function groundOffset(x, z) {
    probe.set(x, 0, z).applyQuaternion(root.quaternion);
    const ground = footing(
      root.position.x + probe.x / metres,
      root.position.z + probe.z / metres,
    );
    return clamp(
      (ground - footing(root.position.x, root.position.z)) * metres - probe.y,
      -0.14,
      0.19,
    );
  }
  return {
    root,
    rider,
    mount,
    character,
    update(t, phase, f, turn, lift, landed, dt, mounted, strafe, speed = 0) {
      const parent = mounted ? mount.saddle : root;
      if (rider.parent !== parent) parent.add(rider);
      mount.root.visible = mounted;
      if (Math.abs(speed) > 0.25) reverse = speed < 0 ? -1 : 1;
      const air = smooth(0, 0.42, lift),
        gallop = smooth(0.67, 0.95, f);
      idle = f > 0.055 || turn || lift ? 0 : idle + dt;
      impact = landed ? 0 : impact + dt;
      const compress = 0.145 * Math.sin(Math.min(1, impact / 0.26) * Math.PI);
      const a = idle % 23;
      const gesture = (start, duration) =>
        smooth(start, start + 0.95, a) *
        smooth(start + duration, start + duration - 0.95, a);
      const look = gesture(1, 4) - gesture(6, 4.4) + gesture(15, 5.5) * 0.76,
        pat = gesture(10.5, 4.2);

      shadow.visible = !!interior(root.position.x, root.position.z);
      shadow.position.y = 0.065 - lift * metres;
      shadow.material.opacity = 0.91 - air * 0.66;

      const state = {
        dt,
        t,
        phase,
        f,
        turn,
        air,
        gallop,
        look,
        pat,
        compress,
        gesture,
        mounted,
        strafe,
        groundOffset,
        yaw: root.rotation.y,
        bridle: mount.bones.Skull,
        reverse,
      };
      if (mounted) mount.update(state);
      character.update(state);
    },
  };
}
