// Six-minute theme, 96 bars of slow 6/8. Pitch numbers are MIDI notes.
// Each shard can supply its own harmony, melodic phrases and orchestration.
const harmony = {
  d: [38, 45, 53, 57, 64],
  b: [34, 41, 50, 57, 62],
  f: [41, 48, 53, 57, 60],
  c: [36, 43, 52, 55, 62],
  g: [31, 43, 50, 58, 65],
  a: [33, 40, 52, 57, 60],
  s: [33, 45, 52, 55, 61],
  e: [40, 47, 55, 59, 62],
};
const phrases = [
  [
    [69, 74, 72],
    [70, 69],
    [65, 69, 72],
    [67],
    [62, 65, 69],
    [67, 65, 64],
    [62, 64, 61],
    [62],
  ],
  [
    [74, 76, 77],
    [76, 72],
    [69, 72, 74],
    [69],
    [70, 74, 77],
    [76, 74],
    [72, 69, 67],
    [69],
  ],
  [
    [65, 67, 69],
    [70, 74],
    [72, 69, 65],
    [64, 62],
    [67, 70, 74],
    [76, 72, 67],
    [69, 65, 61],
    [62],
  ],
  [
    [77, 76, 74],
    [72, 69],
    [70, 69, 65],
    [67],
    [62, 65, 67],
    [69, 74, 72],
    [70, 69, 64],
    [62],
  ],
];
const parts = [
  ["dbfcgbad", 0, 0.47],
  ["dbfcgbsd", 0, 0.64],
  ["dcfabcas", 1, 0.68],
  ["dbfcgbsd", 2, 0.82],
  ["gfbcgbad", 3, 0.54],
  ["dcfabcas", 1, 0.58],
  ["dbfcgbsd", 0, 0.79],
  ["fbfcgcsd", 2, 0.86],
  ["dcfabcas", 1, 0.96],
  ["dbfcgbsd", 3, 1],
  ["dbfcgbsd", 0, 0.71],
  ["dbfcgbdd", 3, 0.4],
];
export function chamberScore(
  _ctx,
  { sequence = parts, melodies = phrases, chords = harmony, beat = 0.625 } = {},
) {
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  return {
    seconds: beat * 6,
    bars: sequence.length * 8,
    play({ ctx, music, tone }, t, bar) {
      const part = Math.floor(bar / 8) % sequence.length,
        i = bar % 8;
      const [path, phrase, level] = sequence[part],
        notes = chords[path[i]];
      const quiet = part === 0 || part === 4 || part === sequence.length - 1;
      const air = quiet ? 0.38 : 0.92;
      // Spread the bass and upper strings, avoiding perfectly aligned attacks.
      notes.forEach((n, j) => {
        if (quiet && j === 3) return;
        for (const side of [-1, 1])
          tone(
            music,
            t + j * 0.062,
            hz(n) * (1 + side * 0.0021),
            level * (j < 2 ? 0.041 : 0.025),
            1.52,
            beat * 13,
            j < 2 ? "triangle" : "sine",
            side * 0.49,
          );
      });
      const fig = part % 2 ? [1, 2, 3, 4, 3, 2] : [0, 2, 4, 1, 3, 2];
      fig.forEach((index, j) => {
        if ((quiet && j % 3 === 2) || (i === 7 && j > 2)) return;
        const at = t + j * beat + 0.012 * Math.sin(bar + j),
          f = hz(notes[index] + 12);
        for (const [multiple, peak, decay] of [
          [1, 0.078, 3.2],
          [2.002, 0.019, 1.42],
          [3.006, 0.008, 0.79],
        ])
          tone(
            music,
            at,
            f * multiple,
            level * peak,
            0.012,
            decay,
            "sine",
            0.43 * Math.sin(j),
          );
      });
      if (i === 0 || i === 4)
        for (const m of [1, 2.01, 2.69])
          tone(
            music,
            t + 0.088,
            hz(notes[2] + 24) * m,
            0.024 / m,
            0.007,
            beat * 11,
            "sine",
            i ? 0.64 : -0.61,
          );
      if (quiet && i < 4) return;
      // Bowed, breath-like lead. Slow vibrato blooms after each attack.
      const line = melodies[phrase][i];
      line.forEach((n, j) => {
        const at = t + beat * (0.15 + (6 * j) / line.length),
          dur = (beat * 5.55) / line.length;
        for (const [m, weight] of [
          [1, 1],
          [2, 0.29],
          [3, 0.14],
          [4, 0.06],
        ]) {
          const osc = ctx.createOscillator(),
            g = ctx.createGain();
          const f = hz(n) * m,
            v = 0.063 * air * level * weight;
          osc.frequency.setValueAtTime(f * 0.989, at);
          osc.frequency.linearRampToValueAtTime(f, at + 0.17);
          for (let k = 1; k < dur * 10; k++)
            osc.frequency.linearRampToValueAtTime(
              f * (1 + 0.003 * Math.cos(k * Math.PI)),
              at + 0.17 + k * 0.1,
            );
          g.gain.setValueAtTime(0, at);
          g.gain.linearRampToValueAtTime(v, at + 0.23);
          g.gain.linearRampToValueAtTime(0.68 * v, at + dur * 0.83);
          g.gain.linearRampToValueAtTime(0, at + dur + 0.32);
          osc.connect(g);
          g.connect(music);
          osc.start(at);
          osc.stop(at + dur + 0.34);
        }
        if (part >= 6 && part < 11)
          tone(
            music,
            at + 0.15,
            hz(n - 12),
            level * 0.04,
            0.37,
            dur + 0.86,
            "triangle",
            -0.45,
          );
      });
    },
  };
}
