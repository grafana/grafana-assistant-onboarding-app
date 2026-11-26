import { css } from '@emotion/css';
import { type ReactNode, useId, useState } from 'react';

import { ChevronDown } from '../vendored/icons';
import { FONT_UI, color, fade } from './foundations';
import { Glyph } from './Glyph';
import { useInk } from './theme';

/** How far the row's hover fill reaches past its content on each side. */
const HOVER_BLEED = 12;

export interface DisclosureProps {
  /** What the row opens, such as a question. */
  title: string;
  /** What shows under the title once it's open. */
  children: ReactNode;
}

/**
 * A row that opens in place to show detail the reader might look at but doesn't need, such as the answer to a
 * question. Its trailing chevron points down when closed and up when open, and its hover fill reaches past its
 * content so the text stays aligned with the rows around it.
 */
export const Disclosure = ({ title, children }: DisclosureProps) => {
  const ink = useInk();
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();
  return (
    <div className={css({ borderTop: ink.pageDivider, '&:last-child': { borderBottom: ink.pageDivider } })}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen((open) => !open)}
        className={css({
          all: 'unset',
          boxSizing: 'border-box',
          position: 'relative',
          isolation: 'isolate',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          width: '100%',
          minHeight: 44,
          paddingBlock: 10,
          cursor: 'pointer',
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: `2px -${HOVER_BLEED}px`,
            zIndex: -1,
            borderRadius: 8,
            backgroundColor: ink.hover,
            opacity: 0,
            pointerEvents: 'none',
            ...fade('opacity'),
          },
          '&:hover::after': { opacity: 1 },
          '&:focus-visible': { outline: `2px solid ${color(ink.focus)}`, outlineOffset: 2, borderRadius: 4 },
        })}
      >
        <span
          className={css({
            flex: 1,
            minWidth: 0,
            fontFamily: FONT_UI,
            fontSize: 14,
            lineHeight: '22px',
            fontWeight: 500,
            color: color(ink.title),
          })}
        >
          {title}
        </span>
        <span
          className={css({
            display: 'flex',
            flexShrink: 0,
            transform: isOpen ? 'rotate(180deg)' : 'none',
            ...fade('transform'),
          })}
        >
          <Glyph icon={ChevronDown} size={16} color={ink.icon} stroke={1.4} />
        </span>
      </button>
      <div
        id={contentId}
        hidden={!isOpen}
        className={css({
          paddingBottom: 14,
          maxWidth: '68ch',
          fontFamily: FONT_UI,
          fontSize: 14,
          lineHeight: '22px',
          color: color(ink.supporting),
        })}
      >
        {children}
      </div>
    </div>
  );
};
