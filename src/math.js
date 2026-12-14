export const TAU = 2 * Math.PI;
export const clamp = (x, l, h) => Math.min(h, Math.max(l, x));
export function smooth(l, h, x) {
  const v = clamp((x - l) / (h - l), 0, 1);
  return v * v * (3 - 2 * v);
}
export function random(seed) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
