import { forwardRef } from 'react';

import { getStyles } from './Icon.styles';
import {
  ICON_SIZES,
  ICON_STROKE_WIDTHS,
  type IconSize,
  type SVGComponent,
  type SVGComponentProps,
} from './types';

export interface IconProps {
  /** Visual size; drives the default stroke width. */
  size?: IconSize;
  /** Override the stroke width for outline icons. Defaults to the size-derived value. */
  strokeWidth?: number;
  /** The icon component to render. */
  component: SVGComponent;
  /**
   * Hide the icon from assistive tech. Use when the icon is inside an
   * already-labelled element (e.g. a button with its own text).
   */
  isAriaHidden?: boolean;
  /** Override the icon's own accessible title. */
  title?: string;
  /** Additional class names applied to the rendered SVG. */
  className?: string;
}

export const Icon = forwardRef<SVGSVGElement, IconProps>(
  (
    {
      size = 'md',
      strokeWidth,
      component: Component,
      isAriaHidden,
      title,
      className,
    },
    forwardedRef,
  ) => {
    const hasSolidFill = Object.hasOwn(Component, 'fill')
      ? Component.fill === 'solid'
      : false;
    const resolvedStrokeWidth = strokeWidth ?? ICON_STROKE_WIDTHS[size];
    const styles = getStyles({
      strokeWidth: resolvedStrokeWidth,
      hasSolidFill,
    });

    const svgProps: SVGComponentProps = {
      'aria-hidden': isAriaHidden,
      title: isAriaHidden ? null : title,
      height: ICON_SIZES[size],
      width: ICON_SIZES[size],
      className: [styles, className].filter(Boolean).join(' '),
    };

    return <Component ref={forwardedRef} {...svgProps} />;
  },
);

Icon.displayName = 'Icon';
