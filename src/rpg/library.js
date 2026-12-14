// Class, spell and item definitions have no renderer or input dependencies.
// Distances here are map units. Times are seconds.
export const classes = [
  {
    name: "Starweaver",
    style: "Ranged • Burst and control",
    color: 0x72dcff,
    spells: [
      [
        "Starfall",
        28,
        0,
        1.3,
        15,
        "bolt",
        "Strike from afar. Restores 12 focus.",
      ],
      ["Eventide", 39, 22, 5, 14, "nova", "Blast enemies within 4 units."],
      ["Moon shell", 42, 14, 12, 0, "ward", "Absorb damage for eight seconds."],
      [
        "Night tide",
        82,
        40,
        16,
        15,
        "stun",
        "Stun the target for three seconds.",
      ],
    ],
  },
  {
    name: "Sunwarden",
    style: "Close range • Guard and burn",
    color: 0xffaa49,
    spells: [
      ["Sun wing", 39, 0, 1.15, 4, "bolt", "Close strike. Restores 12 focus."],
      [
        "Skyfire",
        35,
        15,
        5,
        13,
        "stun",
        "Call lightning. Stuns for three seconds.",
      ],
      ["Dawn guard", 76, 12, 10, 0, "ward", "Absorb damage for eight seconds."],
      ["Phoenix", 93, 36, 14, 6, "nova", "Scorch all enemies within 4 units."],
    ],
  },
  {
    name: "Thorncaller",
    style: "Ranged • Renewal and roots",
    color: 0x6df3ad,
    spells: [
      [
        "Leaf storm",
        24,
        0,
        1.1,
        14,
        "bolt",
        "Throw a flurry of leaves. Restores 12 focus.",
      ],
      [
        "Briar snare",
        26,
        16,
        6,
        13,
        "stun",
        "Hold a foe still for three seconds.",
      ],
      ["Bloom", 57, 18, 10, 0, "heal", "Restore health instantly."],
      [
        "Wolf spirit",
        79,
        32,
        14,
        14,
        "nova",
        "A spirit charges through nearby enemies.",
      ],
    ],
  },
];
export const slots = ["Head", "Shoulders", "Chest", "Cloak", "Focus", "Boots"];
export const sets = [
  {
    name: "Wayfarer",
    cloth: 0x153c60,
    trim: 0xf6be61,
    gem: 0x72ecff,
    power: 0,
    health: 0,
  },
  {
    name: "Rosewood",
    cloth: 0x73314b,
    trim: 0xe8a568,
    gem: 0xff9176,
    power: 0,
    health: 0,
  },
  {
    name: "Mistleaf",
    cloth: 0x126256,
    trim: 0xffdb91,
    gem: 0x63ffd4,
    power: 2,
    health: 6,
  },
  {
    name: "Bellglass",
    cloth: 0x49327f,
    trim: 0xb9dcff,
    gem: 0xbc9aff,
    power: 4,
    health: 9,
  },
  {
    name: "Sovereign",
    cloth: 0x203652,
    trim: 0xffca54,
    gem: 0xfff09d,
    power: 6,
    health: 14,
  },
];
export const skins = [
  "#9280c4",
  "#bc795c",
  "#744633",
  "#edbb98",
  "#659f9c",
  "#66557d",
];
export const hairs = [
  "#d9e8fa",
  "#331f42",
  "#be5930",
  "#234658",
  "#fbcc70",
  "#852961",
];
export const cuts = ["Windswept", "High knot", "Long braid"];
export const speakers = {
  sera: ["Sera", "Keeper of the glass", 0],
  torren: ["Torren", "Oarsman of the last ferry", 1],
  ilyra: ["Ilyra", "Queen of the drowned road", 2],
  keeper: ["The Last Keeper", "Voice of the ferry", 3],
  brin: ["Brin", "Starlight innkeeper", 1],
  mira: ["Mira", "Northwind courier", 2],
  linn: ["Linn", "Watch of Starlight Inn", 0],
  patrol: ["Vale watch", "Guardian of the pass", 2],
};
export const chapters = [
  ["A bell in the grove", "Speak to Sera at the overlook."],
  [
    "Glass That Sings",
    "Collect three pieces of bell glass, then speak to Torren.",
  ],
  [
    "The Hollow Watch",
    "Release the three sentries. Bring their names to Ilyra.",
  ],
  ["The Keeper Below", "Speak to the Last Keeper west of the lake shrine."],
  [
    "The seventh toll",
    "Defeat the Last Keeper. Return to Ilyra and choose the fate of the bell.",
  ],
  ["The long way home", "Bring word to Sera at Moonveil Grove."],
  [
    "The last ferry",
    "The crossing is at peace. Explore the vale or seek out the dragon.",
  ],
];
export const storyCast = [
  ["sera", 178.35, -3.4],
  ["torren", 146, -12.3],
  ["ilyra", 98, 3.9],
  ["brin", 178.65, -53],
  ["mira", 2, -195, "knight"],
  ["patrol", -190, 2, "ranger"],
  ["linn", 178, -36, "mage"],
  ["patrol", 26, -115, "rogue"],
];
export const glass = [
  [179, -10],
  [168, -16],
  [155, -15],
];
export const animals = [
  ["horse", 184, -38],
  ["horse", 174, -34],
  ["stag", 178, -18],
  ["deer", 162, -15.6],
  ["wolf", 150, -14.2],
  ["deer", 158, -19],
  ["bird", 169, -22],
  ["bird", 102, -15],
  ["bird", 91, 7],
  ["koi", 102, -27],
  ["koi", 104, -24],
  ["koi", 108, -32],
  ["bat", 145, -20],
  ["bat", 132, -7],
  ["stag", 2, -188],
  ["horse", -188, -5],
  ["wolf", -129, 110],
  ["deer", 22, -131],
];
export const foes = [
  ["Edda • Bell tender", "skeleton-minion", 138, -12, 105],
  ["Fenn • Lantern guard", "skeleton-warrior", 125, -5.5, 126],
  ["Orris • Song keeper", "skeleton-mage", 112, -2.4, 155],
  ["The Last Keeper", "skeleton-mage", 87, 9, 345],
  ["Vael, the wind eater", "dragon", 17.6, -129, 565],
  ["Forgotten pilgrim", "skeleton-minion", 171, -14.8, 95],
  ["Ash sentinel", "skeleton-warrior", 4, -179, 175],
  ["Ash sentinel", "skeleton-warrior", -139, 109, 175],
  ["Forgotten pilgrim", "skeleton-minion", 104, 3, 110],
  ["Ash sentinel", "skeleton-warrior", 181, -26, 120],
];
export const locationOf = (id) =>
  storyCast.find((a) => a[0] === id).slice(1, 3);
