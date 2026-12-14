# Shardverse

[Play Shard 01 in your browser](https://darthwares.github.io/Shardverse/)

Shardverse is a browser RPG project built around worlds called **shards**. The long-term goal is for a group of friends or a larger community to run a world of their own, set its rules, and invite players through a link.

**Shard 01 · Ashenvale** is the first playable landscape. You arrive in Moonveil Grove on a white stag. Follow the lanterns beneath the eastern gate, take the crossroads across Mirrorwater, or leave the trail for the western shore. A full lap of the outer road covers about 2.13 km and takes around two and a half minutes.

The current release is a single-player Three.js exploration demo. It runs locally in the browser. Multiplayer, enemies, quests, and persistent characters are future work.

## Project goals

1. **Make travel rewarding on its own.** Give each shard a distinctive landscape, a score, and landmarks you can navigate by. Keep the sense of scale when a player moves at full mounted speed.
2. **Let communities host their own shards.** Support public and invite-only worlds with owner-controlled rules, backups, and moderation. Aim for self-hosting without a mandatory player subscription.
3. **Make a shard easy to build.** Separate shared movement and simulation from rendering. Give contributors a documented way to add terrain, original assets, encounters, and quests.
4. **Give groups a reason to play together.** Build server-authoritative movement first, then tab targeting, cooperative roles, loot, and encounters. Make it possible to join friends without a long prerequisite grind.
5. **Connect worlds through portals.** Let a shard advertise destinations and let the receiving server decide which appearance, inventory, and progression data it accepts.

## Ride

Use a desktop browser with WebGL 2, hardware acceleration, a keyboard, and a mouse. Press a key or click in the game to start audio. The first load generates the forest and the map.

| Input                  | Action                                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------------------- |
| W / S                  | Ride forward / back up                                                                             |
| A / D                  | Turn left / right                                                                                  |
| Arrow keys             | Alternate riding controls                                                                          |
| Shift                  | Hold for the base pace of 7 m/s. Normal mounted travel is 14 m/s (+100%).                          |
| R                      | Toggle a guided circuit. From a side trail, this places you on the outer road. Steer to take over. |
| Left drag / right drag | Orbit the camera / steer                                                                           |
| Mouse wheel            | Zoom                                                                                               |
| M                      | Open or close the map                                                                              |
| Escape                 | Controls and separate music and forest volume sliders                                              |
| V / F / H              | Toggle sound, fullscreen, or interface                                                             |
| Home                   | Return to Moonveil Grove                                                                           |
| P                      | Show measured frame rate and ground speed                                                          |

## Run locally

Use Node.js 22.15 or later in the 22 series, or a current LTS release.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Run `npm test` to check travel speed, collision handling, and the guided route. Run `npm run build` and `npm run preview` to try the production build. The generated `dist/` directory can be served by a static web host.

## How the shard works

- [World](src/world.js) defines the mathematical terrain, paths, movement and obstacles. The map and renderer sample the same functions. One map unit spans 1.75 metres.
- [Ground](src/ground.js), [forest](src/flora.js), [sky](src/sky.js), and [ruins](src/ruins.js) use generated geometry, procedural textures, instancing, shadows, animated water, fog, and light shafts. Hemisphere and rim lights approximate bounced light.
- [Moonstag](src/stag.js) builds the mount and rider and animates their gait and cloak. [Sound](src/sound.js) synthesizes the score, ambience, and hoofbeats using Web Audio.
- [HUD](src/hud.js) draws the compass, local map, and zone atlas. [Main](src/main.js) connects controls, camera, simulation, and rendering.

The forest takes inspiration from the scale and twilight palette of Ashenvale in World of Warcraft. The landscape, models, textures, and audio are original to this demo. This independent project is unaffiliated with Blizzard Entertainment.

Three.js is distributed under the [MIT license](public/three-license.txt). Cinzel is distributed under the [SIL Open Font License](public/cinzel-license.txt).
