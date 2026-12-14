import { sevenBells } from "./seven-bells.js";

// Link-only performances, hosted by Suno. No downloaded audio in the shared pack.
const earlier = {
  title: "Where the Sixth Bell Sleeps",
  style:
    "Original slow fantasy orchestral zone score, elven funeral lament for a drowned forest road. 6 to 7 minutes, patient through-composed arc, lilting 6/8, 48 dotted beats per minute. Intimate soaring clear female lyrical soprano singing an invented language, natural breath and gentle portamento, long open vowels, sparse phrases answered across the lake by a distant soft women's choir in open fifths. Quiet gut-strung harp, bowed cello and violas, low ancient wooden flute, glass bells, spacious forest-cathedral reverb. Long stretches of purely instrumental music for exploration. Begin like a memory, bloom into rich bittersweet modal strings under the final voices, dissolve to the same harp harmonics and a single unanswered bell for a seamless atmospheric loop. Grieving, sacred and luminous, nuanced acoustic performance, wide cinematic dynamics.",
  lyrics:
    "[Instrumental opening, 16 bars of rippling harp, solo cello and five spaced glass bells]\n\n[Verse 1, lone soprano, almost a whisper]\nVaeli, vaeli, o Mirava\nSulela nei, orai\nMira se lin, en avora\nThaelen, thaelen, sai\n\n[Wooden flute answers over the harp, 12 bars]\n\n[Verse 2, solo, slowly rising]\nOna ma rei, silivara\nLumei na thora vel\nIri thalen, ira sova\nNaevi en alora, nel\n\n[Choir, distant, very soft]\nAlei, alei\nNaevi en alora\nAlei, alei\nThal mirava, soar\n\n[Long instrumental interlude, 24 bars, cello carries the vocal melody over shifting harp chords, then soft violas and a hollow wooden flute]\n\n[Verse 3, solo with wordless backing voices]\nSerei, serei, na volea\nThira nei umara\nVelai su en, orivana\nNaevi, naevi, ara\n\n[Refrain, voices answering one another across water]\nAlei, alei\nOna ma rei\nAlei, alei\nNa thora vel\nNaevi en alora\nSulela nei, orai\n\n[Instrumental passage, 16 bars, strings swell from a low drone, distant bells, long suspended harmony]\n\n[Verse 4, soprano and low alto in tender harmony]\nVaeli, vaeli, o Mirava\nIri thalen, ira sova\nIlua nei, ilua nei\nThal mirava, soar\n\n[Final choral swell, slow, deeply mournful]\nAlei, alei\nOna ma rei\nAlei, alei\nNa thora vel\nSerei, serei, na volea\nNaevi en alora, nel\n\n[Choir falls away, unaccompanied soprano]\nVaeli, vaeli\nO Mirava\nSulela nei\nOrai\n\n[Extended instrumental coda, harp harmonics, cello and a single distant bell disappearing into silence]",
  takes: [
    {
      name: "Choral",
      id: "346e02b3-54cb-4608-9ece-6d7711d2877d",
    },
    {
      name: "Solo",
      id: "432370e2-25af-48b3-b8ce-3852becc957a",
    },
  ],
};

// This recording was generated on Pro. Keep the earlier takes link-only.
export const lament = {
  title: "The Last Light of Mirrorwater",
  style:
    "A long elegy for a lost elven city beneath a lake. Immersive orchestral fantasy game exploration music, deeply sad, elegant and understated. Six minutes. Unaccompanied female solo voice enters from a great distance, intimate crystalline soprano with a darker low register, natural vibrato. A single original descending modal theme, quiet harp and viol consort, airy wooden flute, contralto responses; at the climax a hushed mixed choir carries it in an ancient vaulted hall. Unmetered recitative alternating with slow lilting 3/4. Generous pauses, a long chamber instrumental between verses, restrained dynamics that leave space for forest ambience. An invented elven language with soft consonants. Ends with the opening open fifth suspended and dying away.",
  lyrics:
    "[Prologue, very distant solo voice, free time]\nEliara...\nO, rei minelle\nIvara, seirin\nEliara...\n\n[Soft harp harmonics, viols answer the voice]\n\n[Verse, low and tender]\nOru mei, ilaven\nThia lume, vae\nSola eiren, sola ven\nAi neria, mae\n\n[Contralto answer]\nEliara, eliara\nSova len, sova len\n\n[Verse, solo soprano]\nTiruva mei orena\nAvira sil e lai\nVela rei, mirathena\nTalu vi ena sai\n\n[Lament, soft layered voices]\nO, mei ara\nO, mei ara\nLiora rei minelle\nEliara\n\n[Long orchestral interlude, 32 bars, bowed viola develops the lament, harp and flute answer, then only a low open fifth]\n\n[Verse, lone voice above a cello pedal]\nSela no, evarin\nUri nava, vae\nIlava se, ilava sin\nAi neria, mae\n\n[Quiet choir]\nSova len\nSova len\nNeriel, eliara\n\n[Instrumental, 16 bars, strings rise in slow waves]\n\n[Final lament, soaring soprano answered by a reverberant mixed choir]\nO, mei ara\nO, mei ara\nLiora rei minelle\nEliara\n\nThia lume, vae\nOru mei, ilaven\nVela rei, mirathena\nSova len, sova len\n\n[Choir fades away, solo in a whisper]\nEliara...\nO, rei minelle\nIvara, seirin\nEliara...\n\n[Long instrumental epilogue, solo harp and viol, dissolving into silence]",
  recordings: [
    sevenBells(1),
    {
      name: "Lament",
      file: (import.meta.env?.BASE_URL ?? "./") + "music/last-light.mp3",
      id: "9ab495b6-559b-4529-9406-a21bae946733",
    },
    sevenBells(2),
    {
      name: "Echoes",
      file: (import.meta.env?.BASE_URL ?? "./") + "music/echoes.mp3",
      id: "5567319d-77d0-4e4e-b50f-e15882ff126f",
    },
  ],
  takes: earlier.takes.map((t) => ({ ...t, title: earlier.title })),
};
