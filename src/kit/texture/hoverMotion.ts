import type { DotFieldRecipe, DotHover } from './paintDotField';
import { hashSeed, random, smoothstep } from './seeded';
import type { FieldPointer } from './useFieldCanvas';

/** The quickest dot closes about two thirds of the gap to its target in 1/FASTEST of a second. */
const FASTEST = 14;

/** The longest step one frame may take, so a frame after a pause doesn't jump. */
const LONGEST_STEP = 1 / 30;

/** How close a dot must get to its target to count as settled. */
const SETTLED = 0.002;

/** The field's response to the pointer over time, dot by dot. */
export interface HoverMotion {
  /** Starts a frame at `now`, in ms, with the pointer's position, or null once it has left. */
  frame: (pointer: FieldPointer | null, now: number) => void;
  /** Each dot's response this frame: it eases towards the pointer at its own pace and twinkles on its own phase. */
  hover: DotHover;
  /** Whether the last frame still had motion: a dot easing, or a pointer over the field to shimmer under. */
  isMoving: () => boolean;
}

/**
 * Makes the field's hover motion. Each dot gets its own pace, twinkle speed and phase from its place in the grid, so
 * the same seed always shimmers the same way.
 */
export const createHoverMotion = (recipe: DotFieldRecipe, seed: string): HoverMotion => {
  const seedHash = hashSeed(seed);
  const levels = new Map<number, number>();
  let pointer: FieldPointer | null = null;
  let seconds = 0;
  let step = 0;
  let moving = false;

  const reachOf = (x: number, y: number) =>
    pointer && recipe.hoverRadius > 0
      ? smoothstep(0, 1, 1 - Math.hypot(x - pointer.x, y - pointer.y) / recipe.hoverRadius)
      : 0;

  return {
    frame: (next, now) => {
      const time = now / 1000;
      step = seconds === 0 ? 0 : Math.min(time - seconds, LONGEST_STEP);
      seconds = time;
      pointer = next;
      moving = pointer !== null && recipe.shimmer > 0;
    },
    hover: (column, row, x, y) => {
      const key = row * 65536 + column;
      const current = levels.get(key) ?? 0;
      const target = reachOf(x, y);
      if (current === 0 && target === 0) {
        return 0;
      }
      const pace = FASTEST * (1 - 0.9 * recipe.hoverLag * random(seedHash, column, row, 5));
      let level = current + (target - current) * (1 - Math.exp(-pace * step));
      if (Math.abs(target - level) < SETTLED) {
        level = target;
      } else {
        moving = true;
      }
      if (level === 0) {
        levels.delete(key);
      } else {
        levels.set(key, level);
      }
      const rate = recipe.shimmerSpeed * (0.5 + random(seedHash, column, row, 6));
      const phase = random(seedHash, column, row, 8);
      const twinkle = 1 - recipe.shimmer * (0.5 + 0.5 * Math.sin(2 * Math.PI * (rate * seconds + phase)));
      return level * twinkle;
    },
    isMoving: () => moving,
  };
};
