# Shardverse

[Play Shard 01 in your browser](https://darthwares.github.io/Shardverse/)

Share the play link with friends. Everyone gets an independent single-player session. No download or GitHub account is required.

Shardverse is a browser RPG project built around worlds called **shards**. The long-term goal is for a group of friends or a larger community to run a world of their own, set its rules, and invite players through a link.

**Shard 01 · Ashenvale** is the first playable landscape. You arrive in Moonveil Grove on a white stag. Follow the lanterns beneath the eastern gate, take the crossroads across Mirrorwater, or leave the trail for the western shore. A full lap of the outer road covers about 3.22 km and takes about 3 minutes 51 seconds on the Moonstag.

The current release is a single-player Three.js exploration demo. It runs locally in the browser. Multiplayer, enemies, quests, and persistent characters are future work.

The road forks just below the starting overlook. Keep straight to ride into Starlight Inn or bear left for the lakeside gate. The map also offers travel to the doorsteps of Starlight Inn, Northwind Lodge, and Amber Hall. You can enter on foot or mounted.

A day takes 12 minutes of play. At midnight, the forest advances to the next season. Auto weather alternates clear skies with showers or winter snow. Press **T** to pick a season, set the hour, pause the clock, or choose clear skies, rain, or snow independently.

[Start at Mirrorwater](https://darthwares.github.io/Shardverse/?view=mirrorwater) to follow the bronze rings of the Drowned Road. Try running off the bank between the markers. You can wade back up the gentler western shore. Steep walls stop uphill movement, including repeated jumps. Falling carries no damage.

Watch grass and ferns rustle as the rider passes, follow the wind in the ribbons and cape, and look for temporary hoofprints or boot prints. The nearest lantern casts a moving shadow. Read the [zone design notes](ZONES.md) for the current landmarks and ideas for future discoveries.

## Project goals

1. **Make travel rewarding on its own.** Give each shard a distinctive landscape, a score, and landmarks you can navigate by. Keep the sense of scale when a player moves at full mounted speed.
2. **Let communities host their own shards.** Support public and invite-only worlds with owner-controlled rules, backups, and moderation. Aim for self-hosting without a mandatory player subscription.
3. **Make a shard easy to build.** Separate shared movement and simulation from rendering. Give contributors a documented way to add terrain, original assets, encounters, and quests.
4. **Give groups a reason to play together.** Build server-authoritative movement first, then tab targeting, cooperative roles, loot, and encounters. Make it possible to join friends without a long prerequisite grind.
5. **Connect worlds through portals.** Let a shard advertise destinations and let the receiving server decide which appearance, inventory, and progression data it accepts.

## Ride under the elders

Start at the [western arch in the rain](https://darthwares.github.io/Shardverse/?view=arch&weather=rain) and press **R** to ride through it. The [north trail](https://darthwares.github.io/Shardverse/?view=north&weather=rain) has a second crossing. Look for drops bouncing off the soil, beads sliding off shrubs, and rings spreading over [Mirrorwater](https://darthwares.github.io/Shardverse/?view=mirrorwater&weather=rain). Rain quiets under the arches and inside the halls.

The forest uses six stereo loops made from [seven CC0 field recordings](public/ambience/credits.txt). **Esc** opens separate sliders for music, forest and water sounds, rain, and footsteps. To use the same playback system in another shard, pass a list of files and a function that sets the levels as in [the Ashenvale mix](src/shards/ashenvale-ambience.js).

## Soundtrack

Click or press a key to start **Seven Bells — The Queen’s Vigil**, a vocal setting of the game's Six Bells theme. A queen waits at the gate for her husband to return from war. Press **L** to see the original Neo-Quenya lyrics with an English translation as she sings. The phrasing uses reconstructed forms. See the [lyric sheet and language notes](public/music/seven-bells.txt).

The background rotation lasts about 22 minutes 47 seconds. [Seven Bells](https://suno.com/song/96b06df2-c6cb-488f-979f-76e49c7c694c) and [Quiet Vigil](https://suno.com/song/26266107-0056-45b7-b3be-ed79c25b3cd4) alternate with [Lament](https://suno.com/song/9ab495b6-559b-4529-9406-a21bae946733) and [Echoes](https://suno.com/song/5567319d-77d0-4e4e-b50f-e15882ff126f) from *The Last Light of Mirrorwater*. All four recordings were generated with Suno Pro and play directly from the game.

Press **L** to switch tracks, seek or choose **Six Bells**, the six-minute instrumental that also plays if a file fails to load. Choral and Solo open optional Suno players for the earlier song _Where the Sixth Bell Sleeps_. Select any bundled recording to resume the playlist.


## Shared assets

[Open Asset Studio](https://darthwares.github.io/Shardverse/studio.html) to preview the rigs, buildings, forest, terrain and instrumental. The [contribution guide](CONTRIBUTING.md) walks through loading a pack, adding a prop and testing its preview.

## Starlight Inn

[Ride to the inn](https://darthwares.github.io/Shardverse/?view=inn) or [start by the hearth](https://darthwares.github.io/Shardverse/?view=hearth). Press **J** to save a PNG of the current view without the interface. Press **P** for frame timing and rendering counts. Add `&profile` to a view link for a fixed 1280 × 720 benchmark.

[Ember hearth](https://darthwares.github.io/Shardverse/studio.html#effects/hearth@1) is a reusable flame, ember and coal effect. Add the returned root to a scene, then call its update function with elapsed seconds. Its return value controls the flicker of the nearest lodge light.

## Ride

Use a desktop browser with WebGL 2, hardware acceleration, a keyboard, and a mouse. Press a key or click in the game to start audio. The first load generates the forest and the map.

| Input                  | Action                                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------------------- |
| W / S                  | Ride forward / back up                                                                             |
| A / D                  | Strafe left / right                                                                                |
| Arrow keys             | Up / down to move, left / right to turn                                                            |
| Shift                  | Hold for half speed. Run at 7 m/s on foot or gallop at 14 m/s (+100%).                             |
| X                      | Mount or dismount                                                                                  |
| Space                  | Jump                                                                                               |
| Q                      | Toggle continuous forward travel. You can steer with the mouse or arrow keys.                      |
| B                      | Toggle first person. Click the scene for mouse look, then press Escape to release.                 |
| C                      | Recenter the camera                                                                                |
| T                      | Sky, seasons, clock, and weather                                                                   |
| Both mouse buttons     | Move forward and steer                                                                             |
| R                      | Toggle a guided circuit. From a side trail, this places you on the outer road. Steer to take over. |
| Left drag / right drag | Orbit the camera / steer                                                                           |
| Mouse wheel            | Zoom all the way in to enter first person. Scroll back to leave.                                   |
| M                      | Open or close the map                                                                              |
| L                      | Soundtrack, song position and arrangements                                                         |
| Escape                 | Controls and separate music, ambience, rain and movement sliders                                              |
| V / F / H              | Toggle sound, fullscreen, or interface                                                             |
| Home                   | Return to Moonveil Grove                                                                           |
| P                      | Show measured frame rate and ground speed                                                          |

## Run locally

Opening `index.html` from your file manager takes you to the hosted release. To run your own checkout, open a terminal in the Shardverse folder. Use Node.js 22.15 or later in the 22 series, or a current LTS release.

```sh
npm ci
npm start
```

Open the local address printed by Vite and keep the terminal running while you play. The default is `http://127.0.0.1:5178/`. If that port is busy, Vite prints the next available one. `npm run dev` also works. Run `npm test` to check travel speed, collision handling, and the guided route. Run `npm run build` and `npm run preview` to try the production build. The generated `dist/` directory can be served by a static web host.

## How the shard works

- [World](src/world.js) defines the mathematical terrain, paths, movement and obstacles. The map and renderer sample the same functions. One map unit spans 2.65 metres.
- [Ground](src/ground.js), [forest](src/flora.js), [sky](src/sky.js), and [ruins](src/ruins.js) use generated geometry, procedural textures, instancing, shadows, animated water, fog, and light shafts. Hemisphere and rim lights approximate bounced light.
- [Painted ground](src/painted.js) mixes rotated brush marks in world space. [The skyline](src/horizon.js) adds distant ridges beyond the playable area. [Climate](src/climate.js) controls the seasonal colors and local precipitation. [The halls](src/halls.js) share a timber frame, interior furnishings and collision layout.
- [The actor controller](src/stag.js) animates a 21-bone Moonstag and a 16-bone Wayfarer with procedural gait, terrain-aware legs and a saddle socket. [Sound](src/sound.js) mixes recordings, synthesized music, ambience and hoofbeats using Web Audio.
- [HUD](src/hud.js) draws the compass, local map, and zone atlas. [Main](src/main.js) connects controls, camera, simulation, and rendering.

The forest takes inspiration from the scale and twilight palette of Ashenvale in World of Warcraft. The landscape, models, textures and score were created for this demo. No Blizzard game assets or recordings are included. This independent project is unaffiliated with Blizzard Entertainment.

Three.js is distributed under the [MIT license](public/three-license.txt). Cinzel is distributed under the [SIL Open Font License](public/cinzel-license.txt).
