import { useTheme2 } from '@grafana/ui';

import { type ColorName, LIFT, color, divider, edge, raisedOn, tint } from './foundations';

/**
 * The color mode a surface draws in. Light mode takes its grays only from `neutral` and dark mode only from `gray`,
 * so a design moves between modes by changing palette and step together.
 */
export type KitMode = 'light' | 'dark';

/** The mode of the Grafana theme the plugin renders in, so the kit switches with the rest of Grafana. */
export const useKitMode = (): KitMode => (useTheme2().isDark ? 'dark' : 'light');

/** The six meanings a state can carry. */
export type Tone = 'problem' | 'caution' | 'progress' | 'good' | 'quiet' | 'settled';

/** A state's colored ink and the tint behind it. */
export interface ToneInk {
  ink: ColorName;
  fill: string;
}

/** Every color a kit surface draws with, for one mode. */
export interface Ink {
  mode: KitMode;
  /** A card's fill: white in light mode, one step lighter than Grafana's dark page in dark mode. */
  card: ColorName;
  /** A card's edge and lift together. */
  cardShadow: string;
  /** A card the reader can press, on hover: a restrained change to its own fill. */
  cardHover: ColorName;
  /** A divider inside a card. */
  cardDivider: string;
  /** A divider on the page around the cards. */
  pageDivider: string;
  /** A faint fill an openable row takes on hover. */
  hover: string;
  title: ColorName;
  supporting: ColorName;
  /** Supporting text over card art takes one more step of ink. */
  supportingOverArt: ColorName;
  sectionTitle: ColorName;
  /** An ordinary icon beside a label: quieter than the label. */
  icon: ColorName;
  /** The Assistant's mark, its one accent. */
  brand: ColorName;
  /** Links mean "go somewhere", at the bright link step. */
  link: ColorName;
  focus: ColorName;
  tone: Record<Tone, ToneInk>;
}

const LIGHT_CARD: ColorName = 'white';
const DARK_CARD: ColorName = 'gray-800';

/**
 * A colored state: its ink on a 10% tint of itself. Light mode takes the 700 step; dark mode the 400 step, still at
 * 10%, so a badge doesn't glow on the dark card.
 */
const colored = (ink: ColorName): ToneInk => ({ ink, fill: tint(ink, 10) });

export const INK: Record<KitMode, Ink> = {
  light: {
    mode: 'light',
    card: LIGHT_CARD,
    cardShadow: `${edge(LIGHT_CARD)}, ${LIFT}`,
    cardHover: 'neutral-50',
    cardDivider: divider(LIGHT_CARD),
    pageDivider: divider('neutral-50'),
    hover: tint('neutral-500', 6),
    title: 'neutral-900',
    supporting: 'neutral-500',
    supportingOverArt: 'neutral-600',
    sectionTitle: 'neutral-700',
    icon: 'neutral-500',
    brand: 'blue-600',
    link: 'orange-600',
    focus: 'blue-500',
    tone: {
      problem: colored('red-700'),
      caution: colored('amber-700'),
      progress: colored('sky-700'),
      good: colored('emerald-700'),
      quiet: { ink: 'neutral-700', fill: color('neutral-100') },
      settled: { ink: 'neutral-700', fill: 'transparent' },
    },
  },
  dark: {
    mode: 'dark',
    card: DARK_CARD,
    cardShadow: `${edge(DARK_CARD)}, 0 2px 2px -1px rgb(0 0 0 / 0.24)`,
    cardHover: 'gray-700',
    cardDivider: divider(DARK_CARD),
    pageDivider: divider('gray-900'),
    hover: tint('gray-500', 10),
    title: 'gray-100',
    supporting: 'gray-400',
    supportingOverArt: 'gray-300',
    sectionTitle: 'gray-300',
    icon: 'gray-400',
    brand: 'blue-400',
    link: 'orange-400',
    focus: 'blue-400',
    tone: {
      problem: colored('red-400'),
      caution: colored('amber-400'),
      progress: colored('sky-400'),
      good: colored('emerald-400'),
      quiet: { ink: 'gray-300', fill: color(raisedOn(DARK_CARD)) },
      settled: { ink: 'gray-300', fill: 'transparent' },
    },
  },
};

/** The kit's colors for the current Grafana theme. */
export const useInk = (): Ink => INK[useKitMode()];
