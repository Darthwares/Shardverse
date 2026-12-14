// Class, spell and item definitions have no renderer or input dependencies.
// Distances here are map units. Times are seconds.
export const classes = [
  {
    name: "Starweaver",
    castTimes: [1.25, 1.65, 0, 2.1],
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
    castTimes: [0, 1.1, 0, 1.5],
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
    castTimes: [1.05, 0, 0, 1.85],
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
  [
    "A coat on a hook",
    "Right-click Sera at Moonveil Grove or approach and press E.",
  ],
  [
    "The Boatman's Coat",
    "Recover the glass of three broken bells below the grove. Take it to Torren at the bend.",
  ],
  [
    "The Unrelieved",
    "Free Edda, Fenn and Orris. Collect the glass at each watch post and bring all six pieces to Ilyra.",
  ],
  [
    "A Song for Six Streets",
    "Restore the bells by the queen in the order of her lullaby. Speak to the Last Keeper.",
  ],
  [
    "The Seventh Sound",
    "Defeat the Last Keeper and return to Ilyra. Decide who will ring the bells.",
  ],
  [
    "A Hook by the Door",
    "Bring the boatman's message to Sera at the overlook.",
  ],
  [
    "The Six Bells",
    "The crossing is at peace. Explore the vale or seek out the dragon.",
  ],
];
export const bells = [
  [
    "Tide",
    0x69e8ff,
    "Cross the water",
    "A wet thumbprint on the oar. Torren counted forty children aboard.",
  ],
  [
    "Hearth",
    0xff985f,
    "Warm the house",
    "A little brass hook. Sera left the stove burning until dawn.",
  ],
  [
    "Loom",
    0xe8b5ff,
    "Weave the sail",
    "A torn hem. The weavers made a sail from the curtains of the inn.",
  ],
  [
    "Orchard",
    0x9cf598,
    "Pick the fruit",
    "An apple seed. Edda packed a winter's fruit for a crossing of half a mile.",
  ],
  [
    "Beacon",
    0xffed8d,
    "Light the way",
    "A blackened wick. Fenn kept the landing lit with the oil from his own supper.",
  ],
  [
    "Crown",
    0xff8bac,
    "Lay the crown down",
    "A sleeve with no hand inside it. Orris tied it to a pole to keep the boat moving.",
  ],
];
export const melody = [1, 3, 2, 4, 0, 5];
export const refrain = melody.map((i) => bells[i][2]).join(" · ");
export const shrines = bells.map((_, i) => [
  95 + Math.cos((i * Math.PI) / 3) * 3.15,
  6.3 + Math.sin((i * Math.PI) / 3) * 2.8,
]);
export const storyCast = [
  ["sera", 178.35, -3.4],
  ["torren", 146, -12.3],
  ["ilyra", 98, 3.9],
  ["brin", 178.65, -53],
  ["mira", 2, -195],
  ["patrol", -190, 2],
  ["linn", 178, -36],
  ["patrol", 26, -115],
];
export const glass = [
  [179, -10],
  [168, -16],
  [155, -15],
  [138, -12],
  [125, -5.5],
  [112, -2.4],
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
  ["Edda • Bell tender", "warden", 138, -12, 105],
  ["Fenn • Lantern guard", "warden", 125, -5.5, 126],
  ["Orris • Song keeper", "warden", 112, -2.4, 155],
  ["The Last Keeper", "warden", 87, 9, 345],
  ["Vael, the wind eater", "dragon", 17.6, -129, 565],
  ["Forgotten pilgrim", "warden", 171, -14.8, 95],
  ["Ash sentinel", "warden", 4, -179, 175],
  ["Ash sentinel", "warden", -139, 109, 175],
  ["Forgotten pilgrim", "warden", 104, 3, 110],
  ["Ash sentinel", "warden", 181, -26, 120],
];
export const locationOf = (id) =>
  storyCast.find((a) => a[0] === id).slice(1, 3);
