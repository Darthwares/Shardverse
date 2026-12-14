# Veilwarden character sources

The rigs, outfits, hair, base heads, source textures and motions are by [Quaternius](https://quaternius.com), released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

The import uses the [Standard glTF exports at OpenAgents commit 6105368](https://github.com/OpenAgentsInc/openagents/tree/61053682b12462d5a0d847a0a819980222aabcce/assets/verse/characters/quaternius). The source directory includes the manifest and original file digests.

| Source | Shardverse use | Included notice |
| --- | --- | --- |
| Universal Base Characters | Skinned head and hair variants | [Base kit](base-license.txt) |
| Modular Character Outfits – Fantasy | Ranger and Peasant parts, shared humanoid skeleton | [Outfits](outfits-license.txt) |
| Universal Animation Library and Universal Animation Library 2 | Locomotion, conversation, sitting, spells and reactions | [Animations](animations-license.txt) |

Shardverse crops the covered body, maps head weights to the named outfit joints and keeps modular clothing on the same 65-joint rig. The meshes and 20 selected clips use meshoptimizer compression. Keep the sibling WebP files beside both body GLBs. The Three.js adapter adds ears, jewelry, shoulder ornaments, a cloak, color variants and saddle poses at runtime.

[Support Quaternius](https://www.patreon.com/quaternius) or contribute another compatible appearance in [the character adapter](../../src/assets/warden.js).
