import { lament } from "./ashenvale-music.js";
export { lament };
import { assets } from "../assets/index.js";
import { climate } from "../climate.js";
import { height, road, clearing, halls, interior, METRES } from "../world.js";

export const ashenvale = {
  score: "music/chamber@1",
  trees: { id: "forest/elders@1", options: { seed: 302 } },
  plants: { id: "forest/glades@1", options: { seed: 81245 } },
  rock: "terrain/slate@1",
  palette: "terrain/brushes@1",
  buildings: "buildings/timber@1",
  mount: "actors/moonstag@1",
  rider: "actors/wayfarer@1",
};
export function loadAshenvale(scene, objects) {
  return assets.load(ashenvale, {
    scene,
    objects,
    climate,
    height,
    road,
    clearing,
    halls,
    interior,
    metres: METRES,
    allowLilies: (x, z) => x > -239 && Math.hypot(x - 115, z + 58) > 21,
  });
}
