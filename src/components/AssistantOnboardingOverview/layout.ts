import { css } from '@emotion/css';

/** The setup card's inner padding. Everything below the card starts its text at the same inset, so the page has one left edge. */
export const INSET = 24;

/** Where the setup card lays its steps out side by side. Both the card and the page measure the same width. */
export const WIDE = '@container (min-width: 720px)';

/**
 * Columns that line up with the setup card's steps. Each step pads its text by the inset on both sides, so on the inset
 * page the same three tracks sit twice the inset apart.
 */
export const columns = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  columnGap: INSET * 2,
  [WIDE]: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
});

/** Content that takes the first two of the step columns. */
export const spanTwo = css({ minWidth: 0, [WIDE]: { gridColumn: 'span 2' } });
