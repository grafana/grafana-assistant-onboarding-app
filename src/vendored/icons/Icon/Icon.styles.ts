import { css } from '@emotion/css';

export const getStyles = ({
  strokeWidth,
  hasSolidFill = false,
}: {
  strokeWidth: number;
  hasSolidFill?: boolean;
}) =>
  css({
    display: 'inline-block',
    verticalAlign: 'middle',
    lineHeight: 0,
    vectorEffect: 'non-scaling-stroke',
    strokeWidth: hasSolidFill ? undefined : strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    stroke: hasSolidFill ? undefined : 'currentColor',
    fill: hasSolidFill ? 'currentColor' : 'none',
  });
