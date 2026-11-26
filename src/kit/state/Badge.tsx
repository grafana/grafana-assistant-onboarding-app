import { css, cx } from '@emotion/css';

import type { SVGComponent } from '../../vendored/icons';
import { FONT_UI, color, tint } from '../foundations';
import { Glyph } from '../Glyph';
import { type Tone, useInk } from '../theme';
import { StateGlyph, type StateGlyphName } from './stateGlyphs';
import { WorkingArc } from './WorkingArc';

/** A badge's height. Its label matches the text around it: 22 beside body text, 20 in list rows. */
export type BadgeSize = 22 | 20;

const SCALE: Record<BadgeSize, { labelSize: number; sideInset: number; glyphHeight: number; arc: number }> = {
  22: { labelSize: 13, sideInset: 6, glyphHeight: 12, arc: 14 },
  20: { labelSize: 12, sideInset: 6, glyphHeight: 12, arc: 13 },
};

export interface BadgeProps {
  tone: Tone;
  label: string;
  /** A state glyph that says what the state means, so state never relies on color alone. */
  glyph?: StateGlyphName;
  /** An outline icon, for facts such as a plan. */
  icon?: SVGComponent;
  /** Shows the working arc, for a short check such as Checking. */
  isWorking?: boolean;
  size?: BadgeSize;
}

/**
 * A condition, request, decision or fact badge: glyph and label on a tint, or the flat neutral fill for quiet facts.
 * The label carries the color, so the badge reads without its tint.
 */
export const Badge = ({ tone, label, glyph, icon, isWorking = false, size = 22 }: BadgeProps) => {
  const ink = useInk();
  const scale = SCALE[size];
  const { ink: inkColor, fill } = ink.tone[tone];
  return (
    <span
      className={cx(
        css({
          boxSizing: 'border-box',
          display: 'inline-flex',
          flexShrink: 0,
          alignItems: 'center',
          gap: 4,
          height: size,
          paddingInline: scale.sideInset,
          borderRadius: 6,
          backgroundColor: fill,
        }),
        tone === 'settled' && css({ border: `1px dashed ${tint(inkColor, 50)}` })
      )}
    >
      {isWorking && <WorkingArc size={scale.arc} ink={inkColor} />}
      {!isWorking && glyph && <StateGlyph name={glyph} color={inkColor} height={scale.glyphHeight} />}
      {!isWorking && !glyph && icon && <Glyph icon={icon} size={scale.glyphHeight} color={inkColor} stroke={1.1} />}
      <span
        className={css({
          fontFamily: FONT_UI,
          letterSpacing: 'normal',
          fontSize: scale.labelSize,
          fontWeight: 500,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          color: color(inkColor),
          fontVariantNumeric: tone === 'quiet' ? 'tabular-nums' : undefined,
        })}
      >
        {label}
      </span>
    </span>
  );
};

/** A short neutral rule between badges in a header, drawn from the surface's own divider. */
export const BadgeSeparator = () => {
  const ink = useInk();
  return (
    <span
      aria-hidden
      className={css({ alignSelf: 'center', width: 0, height: 12, borderLeft: ink.cardDivider, flexShrink: 0 })}
    />
  );
};
