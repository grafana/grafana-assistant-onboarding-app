import { css } from '@emotion/css';

import { FONT_UI, color } from './foundations';
import type { Ink } from './theme';

/**
 * The text roles a page uses. Text is set by its role rather than a chosen size, so equivalent headings, titles and
 * descriptions look the same across the onboarding.
 *
 * - `pageTitle`: the page's one heading, at a working size rather than a display size.
 * - `lead`: the sentence under the page title.
 * - `heading`: a section's heading, close to its content.
 * - `title`: an object's name, such as a step or a capability, in medium weight and the darkest text color.
 * - `supporting`: descriptions and answers, in regular weight and a muted color.
 */
export type TextRole = 'pageTitle' | 'lead' | 'heading' | 'title' | 'supporting';

const ROLES: Record<TextRole, { size: number; lineHeight: number; weight: number; ink: 'title' | 'supporting' }> = {
  pageTitle: { size: 24, lineHeight: 32, weight: 500, ink: 'title' },
  lead: { size: 15, lineHeight: 24, weight: 400, ink: 'supporting' },
  heading: { size: 16, lineHeight: 24, weight: 500, ink: 'title' },
  title: { size: 14, lineHeight: 22, weight: 500, ink: 'title' },
  supporting: { size: 14, lineHeight: 22, weight: 400, ink: 'supporting' },
};

/** A text role's type and color in the current mode. */
export const textRole = (ink: Ink, role: TextRole) => {
  const spec = ROLES[role];
  return css({
    margin: 0,
    fontFamily: FONT_UI,
    letterSpacing: 'normal',
    fontSize: spec.size,
    lineHeight: `${spec.lineHeight}px`,
    fontWeight: spec.weight,
    color: color(ink[spec.ink]),
    textWrap: role === 'pageTitle' || role === 'heading' ? 'balance' : 'pretty',
  });
};

/** Emphasizes a name inside supporting text, such as the control a step refers to, at the same size. */
export const emphasis = (ink: Ink) => css({ fontWeight: 500, color: color(ink.title) });

/**
 * Quiet text over card art takes one more step of ink and a soft halo in the card's fill, so a glow passing behind it
 * never takes it below AA contrast.
 */
export const overArt = (ink: Ink) =>
  css({
    color: color(ink.supportingOverArt),
    textShadow: `0 0 2px ${color(ink.card)}, 0 0 6px ${color(ink.card)}, 0 0 12px ${color(ink.card)}`,
  });
