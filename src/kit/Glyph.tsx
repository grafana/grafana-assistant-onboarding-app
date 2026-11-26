import { css } from '@emotion/css';

import type { SVGComponent } from '../vendored/icons';
import { type ColorName, color as resolve } from './foundations';

export interface GlyphProps {
  /** Any outline icon from `src/vendored/icons`. */
  icon: SVGComponent;
  size: number;
  color: ColorName;
  /** The stroke as it renders on screen, independent of size. */
  stroke?: number;
}

const glyphClass = css({ display: 'block', flexShrink: 0 });

/** An outline icon drawn at a fixed rendered stroke, hidden from assistive technology beside its label. */
export const Glyph = ({ icon: Icon, size, color, stroke = 1.2 }: GlyphProps) => (
  <Icon
    width={size}
    height={size}
    fill="none"
    stroke={resolve(color)}
    strokeWidth={(stroke * 24) / size}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    title={null}
    className={glyphClass}
  />
);
