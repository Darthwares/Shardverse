// Original Neo-Quenya, English, and Suno's approximate [start, end) in ms
// for the two performances. The second singer phrases the verses differently.
const verses = [
  [
    "Lómë tulë, elen síla.",
    "Night comes, a star shines.",
    [29959, 37477],
    [30107, 38378],
  ],
  ["I andossë harin.", "I sit at the gate.", [37477, 45371], [38398, 45714]],
  [
    "Tári nanyë, araninya.",
    "I am a queen, my king.",
    [45371, 52436],
    [45736, 52799],
  ],
  [
    "I andossë horan tye.",
    "At the gate I wait for you.",
    [52436, 59783],
    [52799, 59865],
  ],
  ["Hlarin nyelli enquë.", "I hear six bells.", [59783, 67517], [59865, 67439]],
  ["Enquë, enquë.", "Six, six.", [67517, 74928], [67439, 74886]],
  ["I otsëa nyellë,", "The seventh bell,", [74928, 81342], [74886, 82390]],
  ["Tyen, tyen.", "For you, for you.", [81342, 88879], [82390, 90299]],
  ["Á nantulë ohtallo,", "Come back from war,", [88879, 97012], [90446, 97599]],
  [
    "Á nantulë, verunya.",
    "Come back, my husband.",
    [97012, 103727],
    [97612, 104278],
  ],
  ["I otsëa nyellë", "The seventh bell", [103727, 110266], [104278, 111789]],
  ["Hora tye.", "Waits for you.", [110414, 142547], [111789, 148384]],
  ["Hlarin i súrë,", "I hear the wind,", [142547, 149782], [148384, 151982]],
  ["Hlarin i lassi.", "I hear the leaves.", [149782, 156798], [151982, 156764]],
  [
    "Ma rocco? Ma tye?",
    "A horse? Is it you?",
    [156798, 163764],
    [156764, 162800],
  ],
  [
    "I súrë… i súrë.",
    "The wind… the wind.",
    [163764, 171571],
    [162800, 178100],
  ],
  [
    "Hlarin nyelli enquë.",
    "I hear six bells.",
    [171571, 179075],
    [178100, 186001],
  ],
  ["Enquë, enquë.", "Six, six.", [179075, 186587], [186001, 192798]],
  ["I otsëa nyellë,", "The seventh bell,", [186587, 193254], [192798, 200572]],
  ["Tyen, tyen.", "For you, for you.", [193254, 229413], [200572, 238095]],
  ["I eleni firir,", "The stars fade,", [229724, 237295], [238421, 245155]],
  ["Anar orya.", "The Sun rises.", [237295, 243295], [245155, 252180]],
  [
    "I andossë harin,",
    "I sit at the gate,",
    [243295, 251074],
    [252180, 260010],
  ],
  ["Hórean tye.", "I am waiting for you.", [251074, 259662], [260010, 267345]],
  [
    "Á nantulë ohtallo,",
    "Come back from war,",
    [259679, 277779],
    [267345, 275167],
  ],
  [
    "Á nantulë, araninya.",
    "Come back, my king.",
    [277779, 286791],
    [275167, 282267],
  ],
  [
    "Á nantulë ohtallo,",
    "Come back from war,",
    [286791, 293788],
    [282267, 289614],
  ],
  [
    "Á nantulë, verunya.",
    "Come back, my husband.",
    [293788, 300676],
    [289614, 297254],
  ],
  ["I otsëa nyellë", "The seventh bell", [300676, 307987], [297279, 304387]],
  ["Hora tye.", "Waits for you.", [307987, 318969], [304387, 308373]],
  ["Hlarin nyellë…", "I hear a bell…", [318969, 327525], [308373, 321973]],
  ["Ma tye?", "Is it you?", [327525, 329002], [321973, 324075]],
];

export function sevenBells(take) {
  const id = [
    "96b06df2-c6cb-488f-979f-76e49c7c694c",
    "26266107-0056-45b7-b3be-ed79c25b3cd4",
  ][take - 1];
  return {
    name: take === 1 ? "Seven Bells" : "Quiet Vigil",
    title: "Seven Bells — The Queen’s Vigil",
    file:
      (import.meta.env?.BASE_URL ?? "./") +
      "music/seven-bells-" +
      take +
      ".mp3",
    id,
    cues: verses.map(([original, english, ...times]) => {
      const [start, end] = times[take - 1];
      return { original, english, start: start / 1000, end: end / 1000 };
    }),
  };
}
