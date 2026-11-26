import { css } from '@emotion/css';
import type { ReactNode } from 'react';

import { type ColorName, color as resolve } from '../foundations';

interface GlyphDrawing {
  width: number;
  height: number;
  draw: (stroke: string) => ReactNode;
}

const STROKE = 1.3;

/** Badge glyphs, drawn at a 12px height with the ink at about cap height. Each meaning has one glyph. */
const GLYPHS = {
  /** Grant permission: Needs an admin. */
  key: {
    width: 11,
    height: 12,
    draw: (c: string) => (
      <>
        <circle cx="3.6" cy="7.9" r="2.4" fill="none" stroke={c} strokeWidth={STROKE} />
        <path
          d="M5.3 6.2L10.1 1.4M8.5 3L9.9 4.4M7.1 4.4L8.2 5.5"
          fill="none"
          stroke={c}
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
      </>
    ),
  },
  /** Do a step yourself: Your turn. */
  pointer: {
    width: 10,
    height: 12,
    draw: (c: string) => (
      <path d="M1.2 1.3 8.6 5.1 5.3 6.2 3.9 9.7Z" fill="none" stroke={c} strokeWidth={STROKE} strokeLinejoin="round" />
    ),
  },
  /** Healthy, resolved, concluded: Done, Connected. */
  check: {
    width: 11,
    height: 12,
    draw: (c: string) => (
      <path
        d="M0.9 6.3L3.9 9.3L10.1 2.9"
        fill="none"
        stroke={c}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
} satisfies Record<string, GlyphDrawing>;

export type StateGlyphName = keyof typeof GLYPHS;

const glyphClass = css({ display: 'block', flexShrink: 0 });

interface StateGlyphProps {
  name: StateGlyphName;
  /** A palette step such as `amber-700`. */
  color: ColorName;
  /** The badge's glyph height; the drawing scales from its 12px design. */
  height: number;
}

/** One of the state language's drawn glyphs, scaled from its 12px design to a badge's glyph height. */
export const StateGlyph = ({ name, color, height }: StateGlyphProps) => {
  const glyph: GlyphDrawing = GLYPHS[name];
  const scale = height / 12;
  return (
    <svg
      width={glyph.width * scale}
      height={glyph.height * scale}
      viewBox={`0 0 ${glyph.width} ${glyph.height}`}
      aria-hidden
      className={glyphClass}
    >
      {glyph.draw(resolve(color))}
    </svg>
  );
};
