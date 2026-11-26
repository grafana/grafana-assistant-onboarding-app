import { createHoverMotion } from './hoverMotion';
import type { DotFieldRecipe } from './paintDotField';

const RECIPE = { hoverRadius: 60, hoverLag: 0.8, shimmer: 0, shimmerSpeed: 1.5 } as DotFieldRecipe;

/** Runs frames 16ms apart and returns each dot's response on the last one. */
const run = (
  motion: ReturnType<typeof createHoverMotion>,
  pointer: { x: number; y: number } | null,
  frames: number,
  from = 0
) => {
  const cells = Array.from({ length: 10 }, (_, column) => column);
  let levels: number[] = [];
  for (let index = 0; index < frames; index++) {
    motion.frame(pointer, from + index * 16);
    levels = cells.map((column) => motion.hover(column, 0, 0, 0));
  }
  return levels;
};

describe('createHoverMotion', () => {
  it('moves the dots under the pointer at different paces, then settles them all', () => {
    const motion = createHoverMotion(RECIPE, 'a');
    const early = run(motion, { x: 0, y: 0 }, 4);
    expect(Math.max(...early) - Math.min(...early)).toBeGreaterThan(0.1);
    const late = run(motion, { x: 0, y: 0 }, 200, 64);
    expect(late.every((level) => level === 1)).toBe(true);
    expect(motion.isMoving()).toBe(false);
  });

  it('lets the dots go when the pointer leaves, and stops moving once they have', () => {
    const motion = createHoverMotion(RECIPE, 'a');
    run(motion, { x: 0, y: 0 }, 200);
    const gone = run(motion, null, 400, 3200);
    expect(gone.every((level) => level === 0)).toBe(true);
    expect(motion.isMoving()).toBe(false);
  });

  it('keeps shimmering while the pointer stays over the field', () => {
    const motion = createHoverMotion({ ...RECIPE, shimmer: 0.6 }, 'a');
    const first = run(motion, { x: 0, y: 0 }, 200);
    const later = run(motion, { x: 0, y: 0 }, 20, 3200);
    expect(motion.isMoving()).toBe(true);
    expect(later).not.toEqual(first);
  });
});
