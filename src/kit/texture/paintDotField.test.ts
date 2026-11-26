import { type DotFieldRecipe, layoutDotField } from './paintDotField';

const RECIPE: DotFieldRecipe = {
  spacing: 6,
  dotSize: 2.5,
  minScale: 0.4,
  shape: 'circle',
  orientation: 'vertical',
  stretch: 1,
  colors: ['blue-500', 'blue-300'],
  reach: 0.75,
  clearRight: 0,
  lift: 3,
  curve: 1.4,
  noiseScale: 48,
  noiseStrength: 0.5,
  jitter: 0.5,
  dropout: 0.06,
  smudge: 0.04,
  opacity: 0.9,
  wash: 0.18,
  hoverRadius: 64,
  hoverBoost: 0.6,
  hoverLag: 0.8,
  shimmer: 0.6,
  shimmerSpeed: 1.5,
};

const key = ({ x, y }: { x: number; y: number }) => `${x},${y}`;

describe('layoutDotField', () => {
  it('lays out the same field for the same seed and a different one for another seed', () => {
    expect(layoutDotField(RECIPE, 'a', 600, 72)).toEqual(layoutDotField(RECIPE, 'a', 600, 72));
    expect(layoutDotField(RECIPE, 'b', 600, 72)).not.toEqual(layoutDotField(RECIPE, 'a', 600, 72));
  });

  it('is strongest in the bottom-right corner and leaves the top left clear', () => {
    const dots = layoutDotField({ ...RECIPE, noiseStrength: 0, jitter: 0, dropout: 0 }, 'a', 600, 72);
    const strongest = dots.reduce((best, dot) => (dot.alpha > best.alpha ? dot : best));
    expect(strongest.x).toBeGreaterThan(590);
    expect(strongest.y).toBeGreaterThan(64);
    expect(dots.some((dot) => dot.x < 150)).toBe(false);
  });

  it('keeps the strip along the right edge clear', () => {
    const dots = layoutDotField({ ...RECIPE, clearRight: 48 }, 'a', 600, 72);
    expect(dots.some((dot) => dot.x > 600 - 24)).toBe(false);
    expect(dots.some((dot) => dot.x > 600 - 48)).toBe(true);
  });

  it('lifts dots the hover reaches, even where the field has faded out', () => {
    const still = layoutDotField(RECIPE, 'a', 600, 72);
    expect(still.some((dot) => dot.x < 120)).toBe(false);
    expect(layoutDotField(RECIPE, 'a', 600, 72, (_c, _r, x) => (x < 120 ? 1 : 0)).some((dot) => dot.x < 120)).toBe(
      true
    );
    expect(layoutDotField(RECIPE, 'a', 600, 72, () => 0)).toEqual(still);
    expect(layoutDotField({ ...RECIPE, hoverBoost: 0 }, 'a', 600, 72, () => 1)).toEqual(still);
  });

  it('keeps the dots near the corner when the card widens, so cards of every size share their texture', () => {
    const fixedReach = (width: number) => ({ ...RECIPE, reach: 450 / width });
    const narrow = layoutDotField(fixedReach(600), 'a', 600, 72);
    const wide = new Map(
      layoutDotField(fixedReach(730), 'a', 730, 72).map((dot) => [key({ ...dot, x: dot.x - 130 }), dot])
    );
    for (const dot of narrow) {
      expect(wide.get(key(dot))).toEqual({ ...dot, x: dot.x + 130 });
    }
  });
});
