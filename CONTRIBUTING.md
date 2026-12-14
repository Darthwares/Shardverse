# Building with shared assets

Open the [Asset Studio](https://darthwares.github.io/Shardverse/studio.html) or run `npm ci` and `npm start`, then open `/studio.html` on the local server. Select a model, drag to rotate and scroll to zoom. The Moonstag and Wayfarer support idle, stride, run, jump and a skeleton overlay. Copy ID gives you a versioned reference. Copy the page address to share a specific preview.

## Use a pack in another shard

Put the recipe in your own file under `src/shards/`. Each slot can be a string or an ID with options. Loading creates fresh rig instances, so each rider can animate independently.

```js
import { assets } from "../assets/index.js";
import { actors } from "../stag.js";

export function spawn(scene, footing) {
  const { mount, rider } = assets.load({
    mount: { id: "actors/moonstag@1", options: { coat: 0xbac4d9 } },
    rider: { id: "actors/wayfarer@1", options: { tunic: 0x27484c } }
  }, {});
  return actors(scene, mount, rider, { metres: 1, footing });
}
```

The actor controller uses metres per map unit. Ashenvale uses 2.65. The local forward direction is negative Z and Y points up. The footing callback receives map X and Z and returns ground height in map units. Set the controller root position and rotation before calling its update method. See [the game loop](src/main.js) for phase, gait, jump and strafe inputs.

- [Rigs](src/assets/rig.js) expose a root, named bones, weighted meshes and a skeleton. A mount provides a Saddle bone as `saddle` and a Skull joint for reins. The controller reparents the rider when dismounting. Keep limb profiles in metres and verify weight blending through the full gait.
- [Ashenvale](src/shards/ashenvale.js) supplies terrain, climate uniforms, hall positions and collision services. Use `assets.list()` to inspect every item's required context keys. Keep map coordinates, paths and exclusions in the shard. Supply a repeatable seed for procedural scenery.
- The wind and contact field is shared within a page. Advance it once per frame for the active world. Give the building factory its collision registry and call the returned builder once during world assembly.
- [Six Bells](src/assets/score.js) is a 96-bar procedural score. The [playlist](src/assets/playlist.js) accepts an audio element, an ordered array of file records and callbacks for track changes and failures. [Ashenvale's recordings](src/shards/ashenvale-music.js) stay separate from the core pack.

## Contribute a prop

Create `src/assets/coast.js` with a factory that returns a Three.js object. The studio automatically frames a standalone object or a returned `root`.

```js
import * as T from "three";

export const coast = {
  author: "Your name",
  usage: "Describe the permissions you grant for this asset",
  items: [{
    id: "coast/tideglass@1",
    title: "Tideglass",
    create(_context, { color = 0x64d6cd } = {}) {
      return new T.Mesh(
        new T.OctahedronGeometry(0.4),
        new T.MeshStandardMaterial({ color })
      );
    }
  }]
};
```

1. Import the pack in [the registry](src/assets/index.js) and change the final export to `export const assets = library(core, coast)`. Use a unique lowercase category, name and major version. Keep old versions available when the factory contract changes.
2. Add `needs` for context services your factory reads. The library checks the entire recipe before calling any factories. Add a custom case in [the studio](src/studio.js) for an instanced set, shader, rig or sound that needs special setup.
3. Verify the default preview, a second instance with different options, and placement in the intended shard. Run `npm test` and `npm run build`. For animation, check both mount states, turns, slopes, jumps and idle transitions.
4. Open a pull request with the ID, author, source, permitted uses, dependencies, preview and test results. Include only work you have permission to publish and redistribute. Attribution and usage metadata travel with the pack.

The two bundled Mirrorwater recordings were generated on Suno Pro for this demo. The earlier free-plan takes stay on Suno. Check the rights for each recording before reusing music outside this project. A public repository alone does not grant a separate license to redistribute its contents.
