/** Seeded randomness and easing shared by the textures, so the same seed always draws the same art. */

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Eases from 0 at `from` to 1 at `to`. */
export const smoothstep = (from: number, to: number, value: number) => {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** Hashes a seed string, such as an artifact's ID, to a 32-bit integer. */
export const hashSeed = (seed: string) => {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index++) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** A stable random number from 0 to 1 for a seed and up to three integer coordinates. */
export const random = (seed: number, a: number, b: number, c: number) => {
  let hash = seed ^ Math.imul(a, 0x27d4eb2d) ^ Math.imul(b, 0x165667b1) ^ Math.imul(c, 0x9e3779b1);
  hash = Math.imul(hash ^ (hash >>> 15), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
};
