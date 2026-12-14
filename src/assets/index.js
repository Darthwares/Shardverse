import { wardenPack } from "./warden.js";
import { clipPack } from "./visitors.js";
import { hearth } from "./hearth.js";
import { chamberScore } from "./score.js";
import { library } from "./library.js";
import { woodland } from "./woodland.js";
import { outcrop } from "../stone.js";
import { swatches } from "../painted.js";
import { understory } from "../understory.js";
import { lodges } from "../halls.js";
import { moonstag } from "./moonstag.js";
import { wayfarer } from "./wayfarer.js";

export const core = {
  author: "Shardverse",
  usage: "Original assets for Shardverse shards",
  items: [
    { id: "effects/hearth@1", title: "Ember hearth", create: hearth },
    {
      id: "music/chamber@1",
      title: "Six Bells • instrumental",
      create: chamberScore,
    },
    {
      id: "forest/elders@1",
      title: "Elder trees and ferns",
      create: woodland,
      needs: ["climate"],
    },
    {
      id: "forest/glades@1",
      title: "Meadows, shrubs and pond plants",
      create: understory,
      needs: ["climate", "height", "road", "clearing"],
    },
    {
      id: "terrain/slate@1",
      title: "Lichen and mineral slate",
      create: outcrop,
      needs: ["climate"],
    },
    {
      id: "terrain/brushes@1",
      title: "Forest floor brush atlas",
      create: swatches,
    },
    {
      id: "buildings/timber@1",
      title: "Timber lodges",
      create: (ctx, options) => () => lodges(ctx, options),
      needs: ["scene", "objects", "halls"],
    },
    { id: "actors/moonstag@1", title: "Moonstag", create: moonstag },
    { id: "actors/wayfarer@1", title: "Wayfarer", create: wayfarer },
  ],
};
export const assets = library(core, clipPack, wardenPack);
