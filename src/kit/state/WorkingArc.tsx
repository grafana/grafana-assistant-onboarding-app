import { css, keyframes } from '@emotion/css';

import { type ColorName, color, tint } from '../foundations';

const spin = keyframes({ to: { transform: 'rotate(360deg)' } });

const arcClass = css({
  display: 'block',
  flexShrink: 0,
  animation: `${spin} 1s linear infinite`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});

/** The working arc: a quarter arc spinning on a faint ring, for a short check with no known total. */
export const WorkingArc = ({ size, ink }: { size: number; ink: ColorName }) => {
  const ringWidth = Math.max(1.5, (1.3 * 16) / size);
  const radius = 7.75 - ringWidth / 2;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden className={arcClass}>
      <circle cx="8" cy="8" r={radius} fill="none" stroke={tint(ink, 30)} strokeWidth={ringWidth} />
      <path
        d={`M8 ${8 - radius}A${radius} ${radius} 0 0 1 ${8 + radius} 8`}
        fill="none"
        stroke={color(ink)}
        strokeWidth={ringWidth}
        strokeLinecap="round"
      />
    </svg>
  );
};
