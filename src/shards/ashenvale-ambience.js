import { smooth } from "../math.js";
import { local, shore } from "../world.js";

const files = {};
for (const name of ["woodland", "night", "leaves", "lake", "rain", "hearth"]) {
  files[name] = {
    file: (import.meta.env?.BASE_URL ?? "./") + "ambience/" + name + ".ogg",
    bus: name === "rain" ? "rain" : "forest",
  };
}

// Sources are matched to -23 LUFS. Leave space for the vocals even in rain.
export function levels(p, climate, room, shelter = 0) {
  const rain = climate.condition === "Rain" ? climate.storm.value : 0;
  const dry = 1 - 0.76 * rain;
  const outside = room ? 0.16 : 1 - 0.52 * shelter;
  const frost = climate.snow.value;
  const life = outside * dry * (1 - 0.85 * frost);
  const day = (climate.day * Math.PI) / 2;
  const [x, z] = room ? local(room, p.x, p.z) : [0, 0];
  return {
    woodland: 0.38 * Math.sin(day) * life,
    night: 0.32 * Math.cos(day) * life,
    leaves: (0.15 + 0.18 * frost) * dry * outside,
    lake: 0.24 * smooth(19, 0, shore(p.x, p.z)) * outside * (1 - 0.4 * rain),
    rain: 0.44 * rain * outside,
    hearth: room ? 0.13 + 0.25 * smooth(13, 1, Math.hypot(x, z + 5.32)) : 0,
  };
}

export const ambience = { files, levels };
