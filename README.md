<h1 align="center">Shardverse</h1>

<p align="center">
  A browser RPG built one world at a time with Three.js.
</p>

<p align="center">
  <strong><a href="https://darthwares.github.io/Shardverse/">Play Ashenvale</a></strong> &nbsp; · &nbsp;
  <a href="https://darthwares.github.io/Shardverse/studio.html">Explore Asset Studio</a> &nbsp; · &nbsp;
  <a href="#run-locally">Run locally</a> &nbsp; · &nbsp;
  <a href="#pick-a-first-contribution">Contribute</a>
</p>

[![A rider on a white Moonstag looks down a lantern-lit road toward Starlight Inn, Mirrorwater and the distant peaks of Ashenvale.](docs/moonveil-grove.webp)](https://darthwares.github.io/Shardverse/)

**Somebody hung a dead man's wet coat on Sera's door.** A tune was folded into the pocket. In *The Six Bells*, ride the drowned road, free three sentries and piece together the last crossing of the Mirrorwater ferry. Learn the queen's lullaby and decide what the people on both shores will hear at dusk.

**Press K** to make your hero. Right-click Sera under the gold exclamation mark or press **E** nearby. Open your **journal with N** to follow the main story, carry a letter between lodges, earn a wolf companion or challenge Vael. Prefer to explore? Press **R** for a guided ride or try the [western arch in the rain](https://darthwares.github.io/Shardverse/?view=arch&weather=rain). [All controls](#play-ashenvale)

**Ashenvale is our first shard**, a single-player world you can explore on foot or on a Moonstag. We're building shared tools so communities can [create and host their own worlds](#project-goals).

## Run locally

Use Git, Node.js 22.x (22.15 or later) with npm, and a desktop browser with WebGL 2. No API keys, database or game server needed.

```sh
git clone https://github.com/Darthwares/Shardverse.git
cd Shardverse
npm ci
npm start
```

Open the URL Vite prints, usually [127.0.0.1:5178](http://127.0.0.1:5178/). Keep that terminal running. You should see the rider facing downhill toward Starlight Inn. Open [Asset Studio](http://127.0.0.1:5178/studio.html) on the same server to inspect individual models.

> **Seeing the published game instead of your edits?** Double-clicking `index.html` opens the hosted release. Use the local Vite address to see your changes. If port 5178 is busy, use the port printed in your terminal for both pages.

The hosted game and local build both include 51 recorded lines. For optional live NPC questions with spoken answers, see [local dialogue setup and API usage](docs/adventure.md#optional-live-questions).

### Give your Moonstag a new coat

In [`src/shards/ashenvale.js`](src/shards/ashenvale.js), find `mount: "actors/moonstag@1",` and replace that line with the following entry.

```js
mount: {
  id: "actors/moonstag@1",
  options: { coat: 0x784536, antlers: 0xffcc76 },
},
```

Save and look for a chestnut stag with golden antlers in your local game. Drag to orbit the camera. The [Moonstag in Asset Studio](http://127.0.0.1:5178/studio.html#actors/moonstag@1) should still be white.

You've just changed one shard without changing the [shared model](src/assets/moonstag.js). Restore the original line when you're done experimenting.

## Pick a first contribution

First time contributing? Pick one small change you can show someone on a single ride.

| If you enjoy… | Try this | Where to start |
| --- | --- | --- |
| Exploring | Ride through both tree arches. If you find a snag, share the approach, camera mode and a screenshot. | [Western arch](https://darthwares.github.io/Shardverse/?view=arch&weather=rain) · [North trail](https://darthwares.github.io/Shardverse/?view=north) · [Report a bug](https://github.com/Darthwares/Shardverse/issues/new) |
| Dialogue | Try a different opening question for Sera and follow both replies in the game. | [First Ink edit](docs/adventure.md#try-a-first-edit) |
| Gameplay | Play a class through the Hollow Watch. Which spell feels useful on a steep path? | [Classes](src/rpg/library.js) · [Campaign tests](test/adventure.test.js) |
| Worldbuilding | Sketch a clue for the missing ring at Mirrorwater. Describe what a rider sees on the first visit and what changes on the second. | [Zone ideas](ZONES.md) · [Wayside landmarks](src/wayside.js) |
| 3D art | Make a faceted crystal and preview it by rotating and zooming in Asset Studio. | [Build your first prop](CONTRIBUTING.md#contribute-a-prop) |
| Animation | Try **Stride** and **Jump** with **Skeleton** enabled. Capture a pose where a hoof slips or a joint bends awkwardly. | [Rig preview](https://darthwares.github.io/Shardverse/studio.html#actors/moonstag@1) · [Leg movement](src/assets/moonstag.js) |
| Sound | Compare rain outside, under the roots and beside the hearth. Suggest a mix change with the location and slider settings. | [Ashenvale mix](src/shards/ashenvale-ambience.js) · [Hearth](https://darthwares.github.io/Shardverse/?view=hearth&weather=rain) |
| Tests | Test that moving closer to the hearth increases its volume while the rain stays muffled. | [Weather tests](test/weather.test.js) · [Mix levels](src/shards/ashenvale-ambience.js) |

**You can help without writing code.** [Browse issues](https://github.com/Darthwares/Shardverse/issues) or [share a finding](https://github.com/Darthwares/Shardverse/issues/new). Include the starting link and what you expected to happen so someone else can follow your route.

### Send a change

1. [Fork Shardverse](https://github.com/Darthwares/Shardverse/fork). In your local checkout, run `git switch -c my-change`.
2. Make one focused change. Press **J** to capture before and after images without the interface. For new assets, include the source, author and permitted uses.
3. Run the checks below in a second terminal. [Push to your fork and open a pull request](CONTRIBUTING.md#open-a-pull-request) against `main`. Tell us where to look, what changed and how you tested it.

```sh
npm test
npm run build
```

[How shared assets work](CONTRIBUTING.md#use-a-pack-in-another-shard) · [Build and deployment history](https://github.com/Darthwares/Shardverse/actions/workflows/pages.yml)

## Code map

Follow a frame from input to rendering in [`src/main.js`](src/main.js), or jump straight to one system.

| Change | Start here |
| --- | --- |
| A shard's assets | [Ashenvale recipe](src/shards/ashenvale.js) → [pack registry](src/assets/index.js) → [loader](src/assets/library.js) |
| Movement and paths | [Terrain, gravity and collisions](src/world.js) · [Tree crossings](src/crossings.js) · [Rider controller](src/stag.js) |
| Forest and light | [Painted ground](src/painted.js) · [Trees](src/flora.js) · [Plants](src/understory.js) · [Sky](src/sky.js) |
| Weather and interaction | [Seasons](src/climate.js) · [Rain impacts](src/rain.js) · [Wind and grass](src/field.js) · [Tracks](src/traces.js) |
| Landmarks | [Lodges](src/halls.js) · [Hearth](src/assets/hearth.js) ([preview](https://darthwares.github.io/Shardverse/studio.html#effects/hearth@1)) · [Shrine and gates](src/ruins.js) |
| Quests and dialogue | [Story](story/mirrorwater.ink) · [Campaign](src/rpg/adventure.js) · [Contributor walkthrough](docs/adventure.md) |
| Combat and gear | [Spells and item sets](src/rpg/library.js) · [Effects](src/rpg/spells.js) · [Equipment](src/assets/regalia.js) |
| Wildlife and NPCs | [Visitor pack](src/assets/visitors.js) · [World placement](src/rpg/realm.js) · [Preview Vael](https://darthwares.github.io/Shardverse/studio.html#visitors/dragon@1) |
| Characters | [Rig tools](src/assets/rig.js) · [Moonstag](src/assets/moonstag.js) · [Veilwarden](src/assets/warden.js) · [Model credits](public/wardens/CREDITS.md) |
| Audio | [Mixer](src/sound.js) · [Playlist](src/shards/ashenvale-music.js) · [Ambience](src/assets/ambience.js) |
| Interface | [Game HUD](src/hud.js) · [Styles](src/ui.css) · [Asset Studio](src/studio.js) |

<details>
<summary><strong>Testing, previewing and publishing</strong></summary>

- Run a single test file with `node --test test/weather.test.js`. Try [travel](test/travel.test.js) or [tree crossings](test/crossings.test.js) for movement changes.
- Run `npm run build` and then `npm run preview` to inspect the production build. Vite puts both pages in `dist/`.
- The [Pages workflow](.github/workflows/pages.yml) tests, builds and publishes pushes to `main`.

</details>

## Play Ashenvale

Start in [Moonveil Grove](https://darthwares.github.io/Shardverse/), ride down to [Starlight Inn](https://darthwares.github.io/Shardverse/?view=inn) or step straight into [the warm light of the hearth](https://darthwares.github.io/Shardverse/?view=hearth). Share any of these links with a friend. Each player gets an independent session without a download or account.

### Your first adventure

| Input | Action |
| --- | --- |
| K or I | Customize your name, class, features and six gear slots. Drag the model to turn it. |
| Left-click · Right-click | Select a model or nameplate · Talk, loot, ring a bell or repeat your first attack. Hold both buttons to run and steer. |
| E | Talk, gather glass or study wildlife. Choose numbered dialogue replies with the number keys. |
| N | Review your bell fragments and the queen’s verse, track a quest or manage your companion. |
| Tab or Shift + Tab | Cycle nearby enemies. You can also click their names. |
| 1–4 | Cast class spells. Hover for timing and range. Movement breaks a timed cast. |
| 5 | Use Hush during an enemy cast to interrupt it and recover focus. Dodge the marked ground while Hush recharges. |
| Esc | Cancel a cast, drop your target, close a panel, release the mouse or open display, audio and control settings. |

**Starweavers** strike from range and shield themselves. **Sunwardens** fight up close with fire and a powerful ward. **Thorncallers** slow the fight with roots and restore their own health. Try another class outside combat with **K**. Your level and equipment carry over.

Your browser remembers your character, equipment, quests and choices on this site. Reloading returns you to the starting view. Follow the gold compass marker to resume. Side objectives also offer fast travel from the journal. **New journey** asks before clearing your hero. Local and hosted saves are separate.

A full lap on the Moonstag covers about 3.22 km in just under four minutes. A day takes 12 minutes of play, and the season changes at midnight. Watch the ribbons for wind direction and look back for hoofprints in fresh snow.

<details>
<summary><strong>Movement, camera, map and photo controls</strong></summary>

| Input | Action |
| --- | --- |
| W / S · A / D | Move forward or back · Strafe left or right |
| Arrow keys | Move forward or back with up and down. Turn with left and right. |
| X · Space · Shift | Mount or dismount · Jump · Hold for half speed |
| Q · R | Travel forward continuously · Follow the outer road automatically |
| Left drag · Right drag · Both buttons | Orbit · Steer · Move forward and steer |
| B · C · Scroll | Toggle first person · Recenter · Zoom all the way in for first person |
| M · Home | Open the map and travel to a lodge · Return to Moonveil Grove |
| T | Set the hour, pause the clock, pick a season or change the weather |
| L · V · Esc | Choose music and read lyrics · Mute · Release mouse look or open controls and volume sliders |
| F · H · J | Toggle fullscreen · Hide the interface · Save a photo without the interface |
| P | Show frame timing, rendering counts and ground speed |

Run at 7 m/s or gallop at 14 m/s. From a side trail, **R** moves you onto the outer road. Steer to take over. In first person, click the scene to capture the mouse. For repeatable performance checks, try [the fixed 1280 × 720 inn view](https://darthwares.github.io/Shardverse/?view=inn&profile).

</details>

<details>
<summary><strong>Music, lyrics and field recordings</strong></summary>

Click or press a key to start **Seven Bells — The Queen’s Vigil**. A queen waits at the gate for her husband to return from war. Press **L** to follow the Neo-Quenya words and English translation. The [lyric sheet](public/music/seven-bells.txt) explains the reconstructed language.

[Seven Bells](https://suno.com/song/96b06df2-c6cb-488f-979f-76e49c7c694c) and [Quiet Vigil](https://suno.com/song/26266107-0056-45b7-b3be-ed79c25b3cd4) alternate with [Lament](https://suno.com/song/9ab495b6-559b-4529-9406-a21bae946733) and [Echoes](https://suno.com/song/5567319d-77d0-4e4e-b50f-e15882ff126f). The four Suno Pro recordings play for about 23 minutes. **Six Bells** is the six-minute [procedural instrumental](src/assets/score.js) and plays if a track fails to load. Choral and Solo open the earlier takes on Suno.

Six stereo loops use [seven CC0 field recordings](public/ambience/credits.txt). Press **Esc** to balance music, forest sounds, rain and footsteps independently.

</details>

## Project goals

**Today**, we want exploration to feel rewarding on its own. Try hiding the interface with **H**. Can you find your way back to the inn by landmarks alone?

**Next**, we want to make it easier to build a second shard. A new world should be able to choose its own terrain, architecture and music while reusing movement, weather and animation. The [zone notes](ZONES.md) describe ideas for changing water levels and further discoveries.

**Longer term**, we want communities to host public or invite-only worlds, set their own rules, moderate play and manage backups without a mandatory player subscription. Multiplayer needs server-authoritative movement, followed by persistent characters, quests, cooperative encounters and loot. Portals would let players visit other shards, with each host deciding what can travel between worlds.

## Credits and reuse

Ashenvale takes inspiration from the scale and twilight palette of World of Warcraft. Shardverse is independent and unaffiliated with Blizzard Entertainment. The demo includes no Blizzard assets or recordings.

[Quaternius and Kay Lousberg](public/actors/CREDITS.md) made the 15 CC0 visitor models. The original loading art, portraits and spell icons were generated with OpenAI image generation. The English dialogue uses ElevenLabs stock voices. [inkjs](public/inkjs-license.md), [meshoptimizer](public/meshoptimizer-license.md) and [Three.js](public/three-license.txt) use the MIT license and [Cinzel](public/cinzel-license.txt) uses the SIL Open Font License. The [field recording credits](public/ambience/credits.txt) cover the ambience loops. The repository has no project-wide license. See the [contribution guide](CONTRIBUTING.md) for asset permissions and music provenance.
