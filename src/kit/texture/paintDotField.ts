import { tint } from '../foundations';
import { clamp01, hashSeed, random, smoothstep } from './seeded';
import { type ColorName, resolveColor } from '../palette';

/**
 * A dot field's look: a grid of dots that is strongest in the bottom-right corner and fades towards the top left,
 * waxing and waning with soft noise, under a colour gradient. The same recipe and seed always draw the same field.
 */
export interface DotFieldRecipe {
  /** The distance between dot centres, in px. */
  spacing: number;
  /** A dot's diameter at full strength, in px. */
  dotSize: number;
  /** The share of its full size a dot keeps at the faint end, from 0 to 1. */
  minScale: number;
  shape: 'circle' | 'square';
  /** The way dots stretch and smudges trail: vertical trails downwards, horizontal trails to the right. */
  orientation: 'vertical' | 'horizontal';
  /** A dot's length over its width along its orientation: above 1 stretches dots into dashes. */
  stretch: number;
  /** The colours from the strong corner outwards. */
  colors: ColorName[];
  /** How far the field reaches from the bottom-right corner, as a share of the width. */
  reach: number;
  /**
   * A strip along the right edge, in px, kept clear so a row's chevron stays legible. Dots are absent across its
   * inner half and fade in across its outer half; 0 lets the field run to the edge.
   */
  clearRight: number;
  /** How many times faster the field fades upwards than leftwards. */
  lift: number;
  /** The fade's curve: 1 is linear, higher drops away faster from the corner. */
  curve: number;
  /** The size of one swell of the noise, in px. */
  noiseScale: number;
  /** How strongly the noise waxes and wanes the field, from 0 to 1. */
  noiseStrength: number;
  /** How much each dot's size and opacity varies from its neighbours, from 0 to 1. */
  jitter: number;
  /** The share of dots left out, from 0 to 1. */
  dropout: number;
  /** The share of dots smudged along their orientation, from 0 to 1. */
  smudge: number;
  /** The opacity of a dot at full strength, from 0 to 1. */
  opacity: number;
  /** The opacity of the colour wash under the dots at the corner, from 0 to 1. */
  wash: number;
  /** How far around the pointer the field responds, in px. */
  hoverRadius: number;
  /** How strongly the field swells towards full strength under the pointer, from 0 to 1; 0 ignores the pointer. */
  hoverBoost: number;
  /** How much the dots' paces differ: 0 moves them together, 1 lets the slowest take about ten times as long. */
  hoverLag: number;
  /** How deeply a dot under the pointer twinkles, from 0 to 1. */
  shimmer: number;
  /** How many times a second a dot twinkles, on average. */
  shimmerSpeed: number;
}

/**
 * A dot's response to the pointer this frame, from 0 to 1, by its place in the grid (counted from the bottom-right
 * corner) and its position. Called once for every cell, every frame.
 */
export type DotHover = (column: number, row: number, x: number, y: number) => number;

/** One dot to draw, in px from the field's top-left corner. */
export interface Dot {
  x: number;
  y: number;
  size: number;
  alpha: number;
  smudged: boolean;
}

const valueNoise = (seed: number, x: number, y: number) => {
  const left = Math.floor(x);
  const top = Math.floor(y);
  const u = (x - left) ** 2 * (3 - 2 * (x - left));
  const v = (y - top) ** 2 * (3 - 2 * (y - top));
  const upper = random(seed, left, top, 7) * (1 - u) + random(seed, left + 1, top, 7) * u;
  const lower = random(seed, left, top + 1, 7) * (1 - u) + random(seed, left + 1, top + 1, 7) * u;
  return upper * (1 - v) + lower * v;
};

/** Two octaves of value noise, from 0 to 1. */
const noise = (seed: number, x: number, y: number) =>
  (valueNoise(seed, x, y) * 2 + valueNoise(seed + 1, x * 2.03 + 17, y * 2.03 + 31)) / 3;

/**
 * Lays out the field's dots. The grid is counted from the bottom-right corner, and each dot's randomness comes from
 * its place in that grid, so a wider card adds dots on the left without moving the ones already there.
 */
export const layoutDotField = (
  recipe: DotFieldRecipe,
  seed: string,
  width: number,
  height: number,
  hover?: DotHover
): Dot[] => {
  const seedHash = hashSeed(seed);
  const radius = recipe.reach * width;
  const dots: Dot[] = [];
  if (radius <= 0 || recipe.spacing <= 0) {
    return dots;
  }
  for (let row = 0; row * recipe.spacing < height + recipe.spacing; row++) {
    for (let column = 0; column * recipe.spacing < width + recipe.spacing; column++) {
      const fromRight = recipe.spacing / 2 + column * recipe.spacing;
      const fromBottom = recipe.spacing / 2 + row * recipe.spacing;
      const x = width - fromRight;
      const y = height - fromBottom;
      const fade = Math.max(0, 1 - Math.hypot(fromRight, fromBottom * recipe.lift) / radius) ** recipe.curve;
      const reach = hover ? hover(column, row, x, y) : 0;
      if (fade === 0 && reach === 0) {
        continue;
      }
      const swell = noise(seedHash, fromRight / recipe.noiseScale, fromBottom / recipe.noiseScale);
      const waxed = clamp01(fade * (1 + (swell - 0.5) * 3 * recipe.noiseStrength));
      const clearing = recipe.clearRight > 0 ? smoothstep(recipe.clearRight / 2, recipe.clearRight, fromRight) : 1;
      const strength = (waxed + (1 - waxed) * recipe.hoverBoost * reach) * clearing;
      if (random(seedHash, column, row, 3) < recipe.dropout) {
        continue;
      }
      const sizeJitter = 1 + (random(seedHash, column, row, 1) - 0.5) * recipe.jitter;
      const alphaJitter = 1 + (random(seedHash, column, row, 2) - 0.5) * 2 * recipe.jitter;
      const alpha = clamp01(recipe.opacity * strength * alphaJitter);
      if (alpha < 0.01) {
        continue;
      }
      dots.push({
        x,
        y,
        size: recipe.dotSize * (recipe.minScale + (1 - recipe.minScale) * strength) * sizeJitter,
        alpha,
        smudged: random(seedHash, column, row, 4) < recipe.smudge,
      });
    }
  }
  return dots;
};

/** Fills the field with a gradient that follows the fade: centred on the bottom-right corner, squashed by lift. */
const fillAlongFade = (
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  recipe: DotFieldRecipe,
  width: number,
  height: number,
  stops: [number, string][]
) => {
  ctx.save();
  ctx.translate(width, height);
  ctx.scale(1, 1 / recipe.lift);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, recipe.reach * width);
  for (const [offset, value] of stops) {
    gradient.addColorStop(offset, value);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(-width, -height * recipe.lift, width, height * recipe.lift);
  ctx.restore();
};

const drawDot = (ctx: OffscreenCanvasRenderingContext2D, recipe: DotFieldRecipe, dot: Dot) => {
  const isVertical = recipe.orientation === 'vertical';
  const width = isVertical ? dot.size : dot.size * recipe.stretch;
  const height = isVertical ? dot.size * recipe.stretch : dot.size;
  ctx.globalAlpha = dot.alpha;
  ctx.beginPath();
  if (recipe.shape === 'circle') {
    ctx.ellipse(dot.x, dot.y, width / 2, height / 2, 0, 0, Math.PI * 2);
  } else {
    ctx.rect(dot.x - width / 2, dot.y - height / 2, width, height);
  }
  ctx.fill();
};

/**
 * Paints the field onto a context already scaled to CSS pixels: the colour wash first, then the dots, which are drawn
 * as a mask and filled with the colour gradient so their colour shifts from the corner outwards.
 */
/** One reusable layer per canvas, so a field following the pointer doesn't allocate a canvas every frame. */
const layers = new WeakMap<HTMLCanvasElement | OffscreenCanvas, OffscreenCanvas>();

const layerFor = (canvas: HTMLCanvasElement | OffscreenCanvas) => {
  const existing = layers.get(canvas);
  if (existing && existing.width === canvas.width && existing.height === canvas.height) {
    return existing;
  }
  const layer = new OffscreenCanvas(canvas.width, canvas.height);
  layers.set(canvas, layer);
  return layer;
};

export const paintDotField = (
  ctx: CanvasRenderingContext2D,
  recipe: DotFieldRecipe,
  seed: string,
  width: number,
  height: number,
  hover?: DotHover
) => {
  ctx.clearRect(0, 0, width, height);
  if (recipe.colors.length === 0 || width === 0 || height === 0) {
    return;
  }
  const colors = recipe.colors.map(resolveColor);
  const colorStops = colors.map((value, index): [number, string] => [
    colors.length === 1 ? 0 : index / (colors.length - 1),
    value,
  ]);
  const fadeStops = Array.from({ length: 9 }, (_, index): [number, string] => [
    index / 8,
    tint('black', 100 * (1 - index / 8) ** recipe.curve),
  ]);

  const layer = layerFor(ctx.canvas);
  const layerCtx = layer.getContext('2d');
  if (!layerCtx) {
    return;
  }
  layerCtx.setTransform(ctx.getTransform());
  layerCtx.globalCompositeOperation = 'source-over';
  layerCtx.globalAlpha = 1;
  layerCtx.clearRect(0, 0, width, height);

  if (recipe.wash > 0) {
    fillAlongFade(layerCtx, recipe, width, height, colorStops);
    layerCtx.globalCompositeOperation = 'destination-in';
    fillAlongFade(layerCtx, recipe, width, height, fadeStops);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = recipe.wash;
    ctx.drawImage(layer, 0, 0);
    ctx.restore();
    layerCtx.globalCompositeOperation = 'source-over';
    layerCtx.clearRect(0, 0, width, height);
  }

  layerCtx.fillStyle = 'black';
  for (const dot of layoutDotField(recipe, seed, width, height, hover)) {
    drawDot(layerCtx, recipe, dot);
    if (dot.smudged) {
      // A smudge trails two fainter copies along the orientation, like ink dragged across the grid.
      for (const step of [1, 2]) {
        const offset = step * dot.size * 0.6;
        const along = recipe.orientation === 'vertical' ? { y: dot.y + offset } : { x: dot.x + offset };
        drawDot(layerCtx, recipe, { ...dot, ...along, alpha: dot.alpha / (step + 1) });
      }
    }
  }
  layerCtx.globalAlpha = 1;
  layerCtx.globalCompositeOperation = 'source-in';
  fillAlongFade(layerCtx, recipe, width, height, colorStops);

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(layer, 0, 0);
  ctx.restore();
};
