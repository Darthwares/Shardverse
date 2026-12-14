# Building a place worth revisiting

Start each region with a question the landscape can answer. A rider should notice a landmark from a ridge, find a clue beside the road and discover something different after dark. The route should work with the HUD hidden.

## In the current build

[Visit the Drowned Road](https://darthwares.github.io/Shardverse/?view=mirrorwater). Bronze rings flank the old crossing at Mirrorwater. The pairs continue into the lake, lean out of alignment, then break before the shrine. One ring is missing. Each crystal brightens as a traveler approaches. The western bank offers a gentle route back out of the water.

Watch the ribbons at Moonveil Grove and Silverleaf Pass for wind direction. The taller crystal clusters at Starfall Rise give way to smaller stone cairns in Duskwind Hollow and the Wildheart. Local colors carry onto the trail in the scattered petals.

## Proposed discoveries

| Place | What you notice | What changes when you return |
| --- | --- | --- |
| Mirrorwater | A broken bronze ring caught in the reeds on the west bank | At low water, worn paving stones appear beneath the rings. Stand in the gap at moonrise to hear the lost bell. |
| Moonveil Grove | The inn has a rack of damp riding cloaks and a trail of tiny muddy prints | During rain, warm window light reveals the prints leading under the floorboards. |
| Silverleaf Pass | Every ribbon streams with the wind except one | Follow the contrary current to a narrow vent that sings before snowfall. Snow drifting across the path gives away a sheltered passage. |
| Starfall Rise | Crystals embedded in cracked bedrock all lean toward the same ridge | After a meteor shower, their shadows point to an impact scar beyond the road. |
| Duskwind Hollow | Cairns of the same size line an old procession route | At dusk, lantern moths move between the stones and settle around an empty plinth. |
| The Wildheart | Split tree trunks have grown around fragments of an abandoned bridge | Spring flowers trace the old riverbed. In autumn, fallen leaves briefly collect in the shape of the missing span. |
| Sapphire Strand | Windward rocks are bleached white above a band of dark shells | A storm uncovers an overturned skiff with a bronze fitting that matches the rings at Mirrorwater. |

## Platform priorities

1. **Water levels and access.** Give each basin a water height, shallow paths, a wet shoreline and a safe exit. Let rendering, sounds and traversal sample that same surface. Begin with the old crossing.
2. **Local sound and shelter.** Describe interiors, caves and exposed ridges as volumes. Blend wind, rain, reverb and music at the boundaries. Use the same volumes to shelter plants and travelers.
3. **Persistent discoveries.** Give authored landmarks stable IDs. Store visits and small changes separately from procedural seeds. A repaired ring can stay repaired when the plants regenerate.
4. **Wildlife trails.** Let creatures use the slope and surface rules that govern the player. Leave tracks and scatter flocks before adding any combat.

## Implementation notes

- World coordinates use 2.65 metres per map unit. World X points east and Z points south. Movement speeds and vertical velocity use metres per second.
- [World](src/world.js) handles slope restrictions, water footing and gravity. Deep water currently uses a fixed wading depth. Falling carries no damage.
- [Field](src/field.js) shares air velocity, accumulated drift and recent contacts. [Traces](src/traces.js) samples the rendered terrain triangles for temporary hoof and boot prints. These visual marks do not change collision or persist between visits.
- [Botany](src/botany.js) paints the plant atlas. [Understory](src/understory.js) places it in two layers. The dense layer fades between 140 and 241 metres. The larger patches stay with the terrain. [Stone](src/stone.js) shares a mineral treatment between rocks and cairns.
- [Wayside](src/wayside.js) owns regional colors, marker layouts and proximity reactions. Keep its random seed independent of [forest](src/flora.js) placement. Test the guided ride, entrances and shore exits after changing collision radii.
