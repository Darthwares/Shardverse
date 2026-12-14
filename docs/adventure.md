# Build an adventure in Shardverse

Start with [The Six Bells](../story/mirrorwater.ink). Each named section (an Ink knot) gives a speaker one line, followed by choices or an exit. The game loads a knot based on the hero’s progress. A player can walk away and return without losing an accepted objective.

## Try a first edit

1. Change the **player's choice** in brackets under `=== toll ===`. Keep the arrow and destination. This changes the prompt without changing Sera's voice recording.
2. Run `npm run story` to compile the edited file, then `npm start`. Press **E** beside Sera in Moonveil Grove. Use a fresh browser profile if your hero already accepted her quest.
3. Try both routes, including declining the quest. Run `npm test` and `npm run build`. Include both the Ink file and [compiled story](../src/rpg/story.json) in a pull request.

## Rehearse an encounter

Under `npm start`, append `?encounter=watch` to approach the first sentry, or `?encounter=bells` to rehearse the queen's puzzle. These development previews bypass normal hero storage. Reload to repeat. The production build ignores both shortcuts.

The six pieces use stable indices shared by the [relic list, melody and shrines](../src/rpg/library.js). Each post drops its piece where its sentry falls. A reload restores unclaimed drops to the post. Wrong notes keep previous correct notes. The order follows the verbs in the queen's song. The first three items in the journal are available before combat.

## Add a speaker or objective

- Register a speaker, model and world coordinates in [the library](../src/rpg/library.js). Positions use map units, each worth 2.65 metres. Check the view both on foot and from a Moonstag, including the approach to the marker.
- Write one spoken line per knot. End the line with a speaker tag such as `# sera`. An optional second tag such as `# gather` requests a specific game action. The [compiler](../scripts/story.js) appends the knot name as a line ID.
- In [the campaign](../src/rpg/adventure.js), give the speaker an opening and implement the transition in `advance`. Check prerequisites there. Returning to the same conversation should never give the same reward twice. Add a tracking destination and a [journal entry](../src/rpg/panels.js).
- Keep equipment, appearance and quest progress serializable. Use defaults in `newHero` so old saves load correctly. Current health, individual enemies and player position reset when the browser reloads.
- The [campaign tests](../test/adventure.test.js) demonstrate driving the real Ink choices through both endings, combat and optional quests without opening a browser.

## Voice workflow

Every authored line ships as `public/voices/<knot>.mp3`. The current English recordings use ElevenLabs stock voices selected in [voices.js](../server/voices.js). New contributors can propose script changes without a paid account. Coordinate recording changes before merging. Include recording permissions and provenance with any contributed voice.

`npm run story` is local and free. **Only** `npm run story -- --record` requests new speech for missing files and consumes ElevenLabs credits using the server's `ELEVENLABS_API_KEY`. Existing recordings are skipped. Give rewritten spoken lines a new knot name or intentionally replace the matching recording. Check pronunciation, pacing, relative volume and subtitle timing by ear. Tests check the presence of each MP3 and the text of the compiled line.

## Optional live questions

The public site plays the authored conversations and needs no credentials. On your own machine, set `OPENAI_API_KEY` in the shell launching `npm start` to add an **Ask** field. Add `ELEVENLABS_API_KEY` to hear the responses. Use a loopback address and restart Vite after changing keys. Keep credentials out of browser code, `VITE_*` variables, Git and screenshots.

Only submitting a question invokes the paid live services. [The local middleware](../server/dialogue.js) sends the question, six recent messages at most, the character's background and story context to OpenAI. With voice enabled, ElevenLabs receives the reply for speech synthesis. Set Dialogue volume to zero to skip live speech. Conversation history ends when the panel closes. The game handles choices and rewards independently of generated text.

This endpoint runs in the loopback development server and accepts up to 60 live requests per server session. A static preview has the same recorded dialogue as GitHub Pages. A shared live service would need its own authenticated backend, quotas and a spending policy.

## Add a playable class or a visitor

The [class table](../src/rpg/library.js) describes four abilities per class. Each entry supplies the name, base amount, focus cost, cooldown in seconds, range in map units, effect type and tooltip. Set the matching entry in the class’s `castTimes` array. Zero is instant. A range of zero means self-cast. Slot one restores focus. [Spell effects](../src/rpg/spells.js) receive hit events independently of the combat simulation. Update the [icon atlas](../public/art/glyphs.webp) and glyph lookup for a new class. Check each skill against the Keeper and Vael.

The [visitors pack](../src/assets/visitors.js) caches glTF loads, clones skeletons and plays animation clips. Inspect the [dragon in Asset Studio](https://darthwares.github.io/Shardverse/studio.html#visitors/dragon@1). A different shard can use the same visitor as follows.

```js
import { assets } from "../assets/index.js";

const { scout } = assets.load({ scout: "visitors/ranger@1" }, {});
scene.add(scout.root);
await scout.ready;
// In your update loop, pass elapsed seconds and whether the scout is walking.
scout.tick(dt, walking);
```

Keep new models self-contained, document their [source and permissions](../public/actors/CREDITS.md), and check the rest pose and a walking cycle. The [Veilwarden](../src/assets/warden.js) uses Quaternius clothing, body and motion GLBs with [shared WebP textures](../public/wardens/CREDITS.md). Load `actors/warden@1`, call `dress(newHero())` and await `ready` before framing the model. Every actor has a cloned skeleton, separate material tints and an independent mixer. Use [Asset Studio](https://darthwares.github.io/Shardverse/studio.html#actors/warden@1) to inspect the rig.
