import { css } from '@emotion/css';

import { type KitMode, useKitMode } from '../theme';
import { DotField } from './DotField';
import type { DotFieldRecipe } from './paintDotField';

/** The glows under the dots: one main hue, turned a fixed step in oklch for each glow to the left of the corner. */
interface GlowRecipe {
  /** Every glow's lightness and chroma in oklch, so any main hue lands on the same soft wash. */
  lightness: number;
  chroma: number;
  /** How far each glow to the left turns the hue, in degrees. */
  step: number;
  count: number;
  width: number;
  height: number;
  /** How far apart the glows' centres sit, in px. */
  spacing: number;
  /** Where the corner glow sits against the card's right and bottom edges, in px; below 0 sits it past the edge. */
  right: number;
  bottom: number;
  /** How much lower each glow to the left sits, in px. */
  drop: number;
  opacity: number;
  blur: number;
}

/** The dot field's settings shared by both modes: an even fine grid that swells and shimmers under the pointer. */
const DOTS: Omit<DotFieldRecipe, 'colors' | 'opacity' | 'reach'> = {
  spacing: 6,
  dotSize: 2,
  minScale: 0.5,
  shape: 'circle',
  orientation: 'vertical',
  stretch: 1,
  clearRight: 0,
  lift: 2,
  curve: 1,
  noiseScale: 48,
  noiseStrength: 0.4,
  jitter: 0.3,
  dropout: 0,
  smudge: 0,
  wash: 0,
  hoverRadius: 140,
  hoverBoost: 1,
  hoverLag: 0.8,
  shimmer: 0.6,
  shimmerSpeed: 1.5,
};

/**
 * A quiet wash, so the art gives the card character without competing with what it says. The hue turns only a
 * small step between glows, so the wash stays in one family, blue to indigo, rather than running through purple and
 * pink.
 *
 * Light mode follows the kit's brief card: a light wash on white, and white dots that only show where there's color.
 * Dark mode has no recipe in the kit yet. Its glows are darker and low in chroma so they read as a tint of the gray
 * card rather than a light, and its dots are faint and reach less far, because white dots show on a dark card even
 * where there's no color.
 */
const RECIPES: Record<KitMode, { glow: GlowRecipe; dots: DotFieldRecipe }> = {
  light: {
    glow: {
      lightness: 0.82,
      chroma: 0.07,
      step: 15,
      count: 3,
      width: 360,
      height: 260,
      spacing: 220,
      right: -80,
      bottom: -140,
      drop: 16,
      opacity: 0.28,
      blur: 64,
    },
    dots: { ...DOTS, colors: ['white'], opacity: 0.8, reach: 0.8 },
  },
  dark: {
    glow: {
      lightness: 0.5,
      chroma: 0.07,
      step: 15,
      count: 3,
      width: 360,
      height: 260,
      spacing: 220,
      right: -80,
      bottom: -150,
      drop: 16,
      opacity: 0.3,
      blur: 72,
    },
    dots: { ...DOTS, colors: ['white'], opacity: 0.14, reach: 0.45 },
  },
};

const layer = css({ position: 'absolute', inset: 0, pointerEvents: 'none' });

export interface CardArtProps {
  /** Makes this card's dots its own, so the card draws the same art every time it appears. */
  seed: string;
  /** The main hue in oklch degrees, for the corner glow. The default is the kit's blue. */
  hue?: number;
}

/**
 * The art under a card the assistant made for the reader: a soft wash of color rising from the bottom-right corner
 * under a fine grid of white dots that swell and shimmer near the pointer, and stay still under reduced motion. Place
 * it first inside a positioned, clipped card, behind content that sits in its own positioned layer.
 */
export const CardArt = ({ seed, hue = 255 }: CardArtProps) => {
  const { glow, dots } = RECIPES[useKitMode()];
  // Each glow is known by how many hue steps it turns, which is also its place from the corner.
  const glowTurns = Array.from({ length: glow.count }, (_, turns) => turns);
  return (
    <span aria-hidden className={layer}>
      {glowTurns.map((turns) => (
        <span
          key={turns}
          className={css({
            position: 'absolute',
            right: glow.right + turns * glow.spacing,
            bottom: glow.bottom - turns * glow.drop,
            width: glow.width,
            height: glow.height,
            borderRadius: '50%',
            backgroundColor: `oklch(${glow.lightness} ${glow.chroma} ${hue + glow.step * turns})`,
            filter: `blur(${glow.blur}px)`,
            opacity: glow.opacity,
          })}
        />
      ))}
      <span className={layer}>
        <DotField recipe={dots} seed={seed} />
      </span>
    </span>
  );
};
