import { type ColorName, resolveColor } from './palette';

export type { ColorName };

/** The interface font, Inter, for every label and line of prose. Grafana loads it. */
export const FONT_UI = '"Inter", system-ui, sans-serif';

/** A palette step by name, such as `neutral-500`; the only way the kit names a color. */
export const color = (name: ColorName) => resolveColor(name);

/** A color at a share of its strength, such as a 10% tint behind a badge. */
export const tint = (name: ColorName, percent: number) =>
  `color-mix(in oklch, ${resolveColor(name)} ${percent}%, transparent)`;

/** A light surface's edge: the translucent black ring. Use edge(surface) when the surface may be dark. */
export const RING = '0 0 0 1px rgb(0 0 0 / 0.1)';
/** The smallest lift under a raised control, on the shadow stack. */
export const LIFT = '0 2px 2px -1px rgb(0 0 0 / 0.08)';

/**
 * The shadow stack: stacked low-opacity black layers, each doubling the last, the Y offset equal to the blur and a
 * spread of minus half of it; past 16px the spread eases to a quarter. More layers sit higher: 2 for controls, 3–4 for
 * floating cards, 5 or more for surfaces that should feel very close.
 */
export const shadowStack = (layers: number, opacity = 0.08) =>
  Array.from({ length: layers }, (_, index) => {
    const blur = 2 ** (index + 1);
    const spread = blur > 16 ? blur / 4 : blur / 2;
    return `0 ${blur}px ${blur}px -${spread}px rgb(0 0 0 / ${opacity})`;
  }).join(', ');

/**
 * The surface rules, so no component works out a border or divider by hand. A surface is light up to step 600 and
 * dark from 700. On a light surface a divider is solid, one step darker (white and 50 take 100), and an edge is the
 * translucent black ring. On a dark one a divider is one step lighter at 30%, and an edge one step lighter at 50%.
 * The last step serves at the end of the scale.
 */
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

const stepOf = (surface: ColorName) => {
  if (surface === 'white') {
    return { family: 'neutral', step: 0 };
  }
  if (surface === 'black') {
    return { family: 'neutral', step: 1000 };
  }
  const [family, step] = surface.split('-');
  return { family, step: Number(step) };
};

const isDarkSurface = (surface: ColorName) => stepOf(surface).step >= 700;

/** The step next to a surface, toward the middle of the scale: darker on a light surface, lighter on a dark one. */
const neighbour = (surface: ColorName): ColorName => {
  const { family, step } = stepOf(surface);
  if (isDarkSurface(surface)) {
    const lighter = [...STEPS].reverse().find((candidate) => candidate < step) ?? 900;
    return `${family}-${lighter}` as ColorName;
  }
  const darker = STEPS.find((candidate) => candidate > Math.max(step, 50)) ?? 100;
  return `${family}-${darker}` as ColorName;
};

/** A divider inside a surface: quieter than any border, taken from the surface's own color. */
export const divider = (surface: ColorName) =>
  `1px solid ${isDarkSurface(surface) ? tint(neighbour(surface), 30) : color(neighbour(surface))}`;

/** A surface's outer edge as a ring: the translucent black ring on a light surface, one step lighter at 50% on a dark one. */
export const edge = (surface: ColorName) =>
  isDarkSurface(surface) ? `0 0 0 1px ${tint(neighbour(surface), 50)}` : RING;

/** An element sitting on a dark surface, such as a quiet badge or a tile, fills one step lighter. */
export const raisedOn = (surface: ColorName): ColorName => neighbour(surface);

/** A hover's fade: short and eased out, so it keeps up with the pointer, and instant when motion is reduced. */
export const fade = (...properties: string[]) => ({
  transitionProperty: properties.join(', '),
  transitionDuration: '120ms',
  transitionTimingFunction: 'ease-out',
  '@media (prefers-reduced-motion: reduce)': { transitionDuration: '0ms' },
});
